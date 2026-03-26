import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface GMDData {
  age: number
  pregnancyNo: number
  weight: number
  height: number
  bmi: number
  heredity: number
  result: number
}

interface RiskData {
  age: number
  systolicBP: number
  diastolic: number
  bs: number
  bodyTemp: number
  bmi: number
  prevComplications: number
  preexistingDiabetes: number
  gestationalDiabetes: number
  mentalHealth: number
  heartRate: number
  result: string
}

export function generatePDF(gmdData: GMDData | null, riskData: RiskData | null) {
  const doc = new jsPDF()
  
  // Header
  doc.setFontSize(20)
  doc.setTextColor(79, 70, 229) // Primary color
  doc.text('NovaMater', 20, 20)
  
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text('Pregnancy Health Predictor', 20, 27)
  
  // Title
  doc.setFontSize(16)
  doc.setTextColor(0, 0, 0)
  doc.text('Clinical Assessment Report', 20, 45)
  
  // Date
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  const date = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  doc.text(`Generated: ${date}`, 20, 52)
  
  let yPosition = 65
  
  // Phase 1: GMD Results
  if (gmdData) {
    doc.setFontSize(14)
    doc.setTextColor(0, 0, 0)
    doc.text('Phase 1: Metabolic Screening', 20, yPosition)
    yPosition += 10
    
    // GMD Input Data Table
    autoTable(doc, {
      startY: yPosition,
      head: [['Parameter', 'Value', 'Unit']],
      body: [
        ['Age', gmdData.age.toString(), 'years'],
        ['Pregnancy Number', gmdData.pregnancyNo.toString(), ''],
        ['Weight', gmdData.weight.toString(), 'kg'],
        ['Height', gmdData.height.toString(), 'cm'],
        ['BMI', gmdData.bmi.toFixed(2), 'kg/m²'],
        ['Heredity', gmdData.heredity === 1 ? 'Yes' : 'No', ''],
      ],
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] },
      margin: { left: 20 },
    })
    
    yPosition = (doc as any).lastAutoTable.finalY + 10
    
    // GMD Result
    doc.setFontSize(12)
    doc.setTextColor(0, 0, 0)
    doc.text('Result:', 20, yPosition)
    
    const gmdResultText = gmdData.result === 0 ? 'Normal Range' : 'At Risk'
    const resultColor = gmdData.result === 0 ? [34, 197, 94] : [239, 68, 68]
    doc.setTextColor(resultColor[0], resultColor[1], resultColor[2])
    doc.setFontSize(14)
    doc.text(gmdResultText, 45, yPosition)
    
    yPosition += 10
    
    // Interpretation
    doc.setFontSize(10)
    doc.setTextColor(100, 100, 100)
    const interpretation = gmdData.result === 0 
      ? 'GDM risk indicators are within normal limits. Continue routine monitoring.'
      : 'Elevated GDM risk detected. Further evaluation recommended.'
    doc.text(interpretation, 20, yPosition, { maxWidth: 170 })
    
    yPosition += 15
  }
  
  // Phase 2: Risk Assessment
  if (riskData) {
    doc.setFontSize(14)
    doc.setTextColor(0, 0, 0)
    doc.text('Phase 2: Comprehensive Risk Assessment', 20, yPosition)
    yPosition += 10
    
    // Risk Input Data Table
    autoTable(doc, {
      startY: yPosition,
      head: [['Parameter', 'Value', 'Unit']],
      body: [
        ['Age', riskData.age.toString(), 'years'],
        ['Systolic BP', riskData.systolicBP.toString(), 'mmHg'],
        ['Diastolic BP', riskData.diastolic.toString(), 'mmHg'],
        ['Blood Sugar', riskData.bs.toFixed(1), 'mmol/L'],
        ['Body Temperature', riskData.bodyTemp.toFixed(1), '°F'],
        ['BMI', riskData.bmi.toFixed(2), 'kg/m²'],
        ['Heart Rate', riskData.heartRate.toString(), 'bpm'],
        ['Previous Complications', riskData.prevComplications === 1 ? 'Yes' : 'No', ''],
        ['Preexisting Diabetes', riskData.preexistingDiabetes === 1 ? 'Yes' : 'No', ''],
        ['Gestational Diabetes', riskData.gestationalDiabetes === 1 ? 'Yes' : 'No', ''],
        ['Mental Health Issues', riskData.mentalHealth === 1 ? 'Yes' : 'No', ''],
      ],
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] },
      margin: { left: 20 },
    })
    
    yPosition = (doc as any).lastAutoTable.finalY + 10
    
    // Risk Result
    doc.setFontSize(12)
    doc.setTextColor(0, 0, 0)
    doc.text('Risk Level:', 20, yPosition)
    
    const riskColors: { [key: string]: number[] } = {
      'Low Risk': [34, 197, 94],
      'Moderate Risk': [251, 191, 36],
      'High Risk': [239, 68, 68]
    }
    const color = riskColors[riskData.result] || [100, 100, 100]
    doc.setTextColor(color[0], color[1], color[2])
    doc.setFontSize(14)
    doc.text(riskData.result, 50, yPosition)
    
    yPosition += 10
    
    // Recommendations
    doc.setFontSize(12)
    doc.setTextColor(0, 0, 0)
    doc.text('Recommendations:', 20, yPosition)
    yPosition += 7
    
    doc.setFontSize(10)
    doc.setTextColor(60, 60, 60)
    
    const recommendations: { [key: string]: string[] } = {
      'Low Risk': [
        '• Continue routine prenatal care',
        '• Maintain healthy diet and regular exercise',
        '• Monitor blood sugar levels as recommended',
        '• Schedule regular check-ups with healthcare provider'
      ],
      'Moderate Risk': [
        '• Increase frequency of prenatal visits',
        '• Consider dietary consultation with nutritionist',
        '• Monitor blood pressure and blood sugar more frequently',
        '• Discuss risk factors with healthcare provider',
        '• Consider stress management techniques'
      ],
      'High Risk': [
        '• Immediate consultation with healthcare provider required',
        '• Close monitoring of vital signs recommended',
        '• Specialized care may be necessary',
        '• Follow strict dietary and lifestyle guidelines',
        '• Regular blood sugar and blood pressure monitoring essential',
        '• Consider hospitalization if symptoms worsen'
      ]
    }
    
    const recs = recommendations[riskData.result] || ['• Consult with healthcare provider']
    recs.forEach(rec => {
      doc.text(rec, 20, yPosition)
      yPosition += 5
    })
  }
  
  // Footer
  doc.setFontSize(8)
  doc.setTextColor(150, 150, 150)
  doc.text('This report is for informational purposes only and does not replace professional medical advice.', 20, 280)
  doc.text('Please consult with a qualified healthcare provider for proper diagnosis and treatment.', 20, 285)
  
  // Save PDF
  const filename = `NovaMater_Assessment_${new Date().getTime()}.pdf`
  doc.save(filename)
}
