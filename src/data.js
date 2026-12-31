export const jobs=[
 ['Husky Technologies','Proactive Monitoring Specialist / SME','Sep 2023 to present','Bolton, Ontario','factory',[
 'I monitor 1,000+ injection moulding machines across the globe and trace recurring alarms and cycle interruptions. I have sent 10,000+ WCY (WeCallYou) reports to customers, catching machine faults early.',
 'I track availability, performance, quality, part weight and energy use. I also support PLC logic, firmware upgrades, safety retrofits and Advantage+Elite software.',
 'I build Power BI reports and Power Apps tools, write guides and mentor new hires.']],
 ['Flodraulic','Electromechanical Engineering Technician Placement','Jan to Apr 2023','Georgetown, Ontario','circuit-board',[
 'I programmed a Danfoss PLUS+1 controller to communicate over CAN bus for a connected industrial application.',
 'I built wire harnesses and AC/DC panels from schematics and troubleshot radio links for remote truck operation.']],
 ['Royal Castor Products Limited','Management Executive, Industrial Maintenance','Oct 2020 to Oct 2021','Sidhpur, Gujarat','settings',[
 'I supported PLC systems for moulding machines, extruders, hoppers and compressors. I helped schedule preventive maintenance and took part in safety audits.',
 'I checked dimensions in the quality lab, recorded results and adjusted machine settings.']],
 ['The Home Depot Canada','Hardware Sales Associate, part time','Jan 2022 to present','Brampton, Ontario','wrench',[
 'I advise customers on power, pneumatic and hydraulic tools. I earned at least six Associate of the Week badges and Employee of the Month recognition.']]
]
export const skills=[
 ['cpu','Automation & controls','PLC, SCADA, sensors, servo drives, pneumatics, hydraulics, AutoCAD and SOLIDWORKS.'],
 ['activity','Machine reliability','Condition Monitoring, Predictive Maintenance, Reliability Engineering, FMEA, SPC, 8D, 5 Whys and Six Sigma concepts.'],
 ['chart-no-axes-combined','Industrial data','Microsoft Power BI, Power BI & Power Apps, Python, Modbus, CAN bus and MATLAB.']
]
export const facts=[
 [/contact|mail|linkedin|reach|hire|phone|mobile|call|number/i,'Email dhavalwork312@gmail.com, or find Dhaval on LinkedIn at linkedin.com/in/dhaval312.'],
 [/challenge|pick and place|robot game|interlock/i,'The robot challenge is in Machine Lab. It teaches how an interlock blocks unsafe moves in the simulation. Try to move the blue part in six commands.'],
 [/^servo|who are you/i,'I’m Servo, a portfolio assistant for questions about Dhaval’s experience, skills and education.'],
 [/husky|monitor|current|alarms?|injection|power (bi|apps)|reliability/i,'Dhaval monitors 1,000+ injection moulding machines across the globe at Husky Technologies using the Advantage+Elite program. He has sent 10,000+ WCY (WeCallYou) reports to customers, using root cause analysis including 8D, 5 Whys and Six Sigma concepts. More proactive than reactive, catching machine faults early.'],
 [/flodraulic|can bus|plus|danfoss|radio|hydraulic/i,'At Flodraulic, Dhaval programmed a Danfoss PLUS+1 controller over CAN bus. He also built harnesses and electrical panels and worked on radio links for remote truck operation.'],
 [/royal|castor|maintenance|india/i,'At Royal Castor in Gujarat, he supported PLC equipment, helped plan preventive maintenance and performed dimensional checks.'],
 [/depot|award/i,'Dhaval advises customers on tools at The Home Depot Canada. He earned at least six Associate of the Week badges and Employee of the Month recognition.'],
 [/plc|skill|tools|stack|software|control|cad|python|solidworks/i,'His skills include PLC, SCADA, sensors, servo drives, pneumatics, hydraulics, AutoCAD, SOLIDWORKS, Condition Monitoring, Predictive Maintenance, Reliability Engineering, FMEA, SPC, Microsoft Power BI, Power BI & Power Apps, Python, Modbus, CAN bus and MATLAB.'],
 [/education|degree|college|stud|sheridan|ganpat|school|university/i,'He earned a BTech in Mechatronics, Robotics and Automation Engineering at Ganpat University in 2020 and an Electromechanical Engineering Technician diploma at Sheridan College in 2023.'],
 [/language|speak/i,'He speaks English, Hindi and Gujarati.'],
 [/where|location|based|live/i,'Dhaval is based in the Greater Toronto Area in Ontario, Canada.'],
 [/resume|résumé|\bcv\b/i,'You can contact Dhaval on LinkedIn at linkedin.com/in/dhaval312, or by email at dhavalwork312@gmail.com.'],
 [/stair|climber|six-legged|defense|defence|projects?/i,'His projects include the Stair Climber Robot at Sheridan College and the Six-Legged Defense Robot at Ganpat University. Both used AutoCAD and SOLIDWORKS for design work and FMEA analysis.'], [/arm|lab|robot/i,'The arm and machine lab are interactive illustrations for this site. For a real example of his controls work, ask about Flodraulic.'],
 [/dhaval|experience|background|work|career|who|hello|^hi\b/i,'Dhaval Patel is a Mechatronics Engineering Graduate and Proactive Monitoring Specialist / SME at Husky Technologies in Ontario. His background covers industrial maintenance, controller programming and machine monitoring.']
]
export function lookup(q){
 return facts.find(([rule])=>rule.test(q))?.[1] || 'I don’t have that detail. Try asking about Husky, skills or education, or contact Dhaval directly.'
}
export const stages=['Fill','Pack','Cool','Eject']
export const baseline=[3,4,9,2]
export const cases=[
 [2,5,'Cooling took five extra seconds. Compare temperature trends with earlier cycles before drawing a conclusion.'],
 [0,3,'Filling took three extra seconds. Compare fill time and pressure trends across several cycles.'],
 [3,4,'Ejection took four extra seconds. Check when the position signal arrived in the event history.'],
 [1,2,'Packing took two extra seconds. Compare the recorded hold duration with the previous batch.']
]
export function readings(index){
 const [stage,delay]=cases[index]
 const current=baseline.slice()
 current[stage]+=delay
 return current
}
