import joblib
import os
import json
import numpy as np
import pandas as pd
from typing import Dict, Any
from app.models.schemas import GMDInput, RiskInput, PredictionResponse, XAIMetrics
from app.core.rules import MedicalRules

class PredictionService:
    def __init__(self):
        # Paths relative to backend root
        self.base_path = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
        self.models_path = os.path.join(self.base_path, "..", "models")
        
        # Load configs
        with open(os.path.join(self.models_path, 'feature_list_gmd.json')) as f:
            self.gmd_features = json.load(f)['features']
        with open(os.path.join(self.models_path, 'feature_list_risk.json')) as f:
            self.risk_features = json.load(f)['features']
            
        # Load scalers
        self.scaler_gmd = joblib.load(os.path.join(self.models_path, 'scaler_gestational.joblib'))
        self.scaler_risk = joblib.load(os.path.join(self.models_path, 'scaler_risk.joblib'))
        
        # Load models
        # GDM: Optimized Logistic Regression with polynomial features
        gmd_package = joblib.load(os.path.join(self.models_path, 'gmd_logistic_regression_optimized.pkl'))
        self.model_gmd = gmd_package['model']
        self.poly_gmd = gmd_package['poly']
        self.scaler_gmd_poly = gmd_package['scaler']
        
        # Risk: XGBoost
        self.model_risk = joblib.load(os.path.join(self.models_path, 'xgb_risk_model.pkl'))

    def _get_risk_level(self, proba: float) -> str:
        if proba < 0.3: return "low"
        if proba < 0.7: return "medium"
        return "high"

    def _get_feature_importance(self, model: Any, feature_names: list) -> Dict[str, float]:
        """
        Extracts global feature importance from the model for XAI.
        Supports tree-based models (feature_importances_) and linear models (coef_).
        """
        if hasattr(model, 'feature_importances_'):
            importances = model.feature_importances_
        elif hasattr(model, 'coef_'):
            importances = np.abs(model.coef_[0])
        else:
            return {feat: 0.0 for feat in feature_names[:5]}
        
        # If model has more features than names (e.g. polynomial), aggregate back
        if len(importances) > len(feature_names):
            try:
                poly_names = self.poly_gmd.get_feature_names_out(feature_names)
                agg = {feat: 0.0 for feat in feature_names}
                for pname, imp in zip(poly_names, importances):
                    for feat in feature_names:
                        if feat in pname:
                            agg[feat] += imp
                sorted_feats = sorted(agg.items(), key=lambda x: x[1], reverse=True)[:5]
                total = sum(v for _, v in sorted_feats)
                if total > 0:
                    return {k: float(v / total) for k, v in sorted_feats}
                return {k: float(v) for k, v in sorted_feats}
            except Exception:
                importances = importances[:len(feature_names)]
        
        indices = np.argsort(importances)[::-1][:5]
        return {feature_names[i]: float(importances[i]) for i in indices}

    def predict_gmd(self, input_data: GMDInput) -> PredictionResponse:
        # Prepare data
        data_values = [getattr(input_data, feat.replace(' ', '_')) for feat in self.gmd_features]
        df = pd.DataFrame([data_values], columns=self.gmd_features)
        
        # Pipeline: scale -> polynomial features -> scale poly -> predict
        data_scaled = self.scaler_gmd.transform(df)
        data_poly = self.poly_gmd.transform(data_scaled)
        data_poly_scaled = self.scaler_gmd_poly.transform(data_poly)
        
        # Predict
        proba = float(self.model_gmd.predict_proba(data_poly_scaled)[0][1])
        risk_level = self._get_risk_level(proba)
        
        # Get guidance
        guidance = MedicalRules.get_guidance(risk_level)
        
        # XAI
        xai = XAIMetrics(feature_importance=self._get_feature_importance(self.model_gmd, self.gmd_features))
        
        return PredictionResponse(
            risk_level=risk_level,
            probability=proba,
            advice=guidance["advice"],
            warnings=guidance["warnings"],
            xai=xai
        )

    def predict_risk(self, input_data: RiskInput) -> PredictionResponse:
        # Prepare data
        # Prepare data - Create DataFrame with feature names to avoid warnings
        data_values = [getattr(input_data, feat.replace(' ', '_')) for feat in self.risk_features]
        df = pd.DataFrame([data_values], columns=self.risk_features)
        
        data_scaled = self.scaler_risk.transform(df)
        
        # Predict
        proba = float(self.model_risk.predict_proba(data_scaled)[0][1])
        risk_level = self._get_risk_level(proba)
        
        # Get guidance
        guidance = MedicalRules.get_guidance(risk_level)
        
        # XAI
        xai = XAIMetrics(feature_importance=self._get_feature_importance(self.model_risk, self.risk_features))
        
        return PredictionResponse(
            risk_level=risk_level,
            probability=proba,
            advice=guidance["advice"],
            warnings=guidance["warnings"],
            xai=xai
        )

# Singleton instance
prediction_service = PredictionService()
