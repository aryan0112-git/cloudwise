export const ROLL_NO = "2500320100310";
export const PARAMS = { utilisation: 0.7, minInstances: 1, hoursPerMonth: 720, days: 30 };
export const RATES = {
  vm: [ { name: "Small", price: 4, cap: 100 }, { name: "Medium", price: 8, cap: 200 }, { name: "Large", price: 16, cap: 400 } ],
  reservedDiscount: 0.4,
  paas: { price: 6, cap: 150 },
  saasPerUser: 150,
  onPrem: { capex: 240000, months: 36, upkeep: 3000, cap: 400 },
  storage: 2,
  transfer: 5,
};
export const TEMPLATES = {
  "college ERP": [5,5,5,5,5,10,30,80,200,450,600,550,350,400,500,450,300,200,150,180,150,80,30,10],
  "food delivery": [40,20,10,10,10,20,50,100,150,150,200,400,700,650,300,200,200,300,500,800,900,600,300,100],
};
