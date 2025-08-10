import { nanoid } from 'nanoid';

const categories = ['Electronics', 'Components', 'Accessories', 'Tools'];
const suppliers = ['TechSupply Co', 'Component Central', 'ElectroWorks Ltd', 'Industrial Parts Inc'];
const locations = ['A1-01', 'A1-02', 'B2-15', 'B2-16', 'C3-08', 'C3-09'];

const productNames = [
  'Widget Pro X1', 'Circuit Board Alpha', 'Sensor Module Beta', 'Display Unit Gamma',
  'Processor Core Delta', 'Memory Stick Epsilon', 'Cable Assembly Zeta', 'Adapter Hub Eta',
  'Testing Device Theta', 'Storage Unit Iota', 'Power Supply Kappa', 'Interface Card Lambda'
];

export const generateInventory = () => {
  const items = [];
  
  // Create demo items with specific stock scenarios for better demonstration
  const demoScenarios = [
    // Critical/Empty Stock Items (Red Status)
    { name: 'Widget Pro X1', stock: Math.floor(Math.random() * 26), maxStock: 532, reorderPoint: 150, status: 'critical', backorders: 25 },
    { name: 'Circuit Board Alpha', stock: Math.floor(Math.random() * 6) + 3, maxStock: 1410, reorderPoint: 300, status: 'critical', backorders: 15 },
    { name: 'Sensor Module Beta', stock: Math.floor(Math.random() * 8) + 8, maxStock: 252, reorderPoint: 80, status: 'critical', backorders: 8 },
    { name: 'Display Unit Gamma', stock: Math.floor(Math.random() * 10) + 15, maxStock: 812, reorderPoint: 200, status: 'critical', backorders: 12 },
    { name: 'Processor Core Delta', stock: Math.floor(Math.random() * 5) + 1, maxStock: 1656, reorderPoint: 400, status: 'critical', backorders: 45 },
    
    // Low Stock Items (Warning Status)
    { name: 'Memory Stick Epsilon', stock: Math.floor(Math.random() * 30) + 35, maxStock: 460, reorderPoint: 120, status: 'low', backorders: 5 },
    { name: 'Cable Assembly Zeta', stock: Math.floor(Math.random() * 40) + 55, maxStock: 1987, reorderPoint: 180, status: 'low', backorders: 0 },
    { name: 'Adapter Hub Eta', stock: Math.floor(Math.random() * 50) + 70, maxStock: 891, reorderPoint: 250, status: 'low', backorders: 3 },
    { name: 'Testing Device Theta', stock: Math.floor(Math.random() * 60) + 85, maxStock: 1296, reorderPoint: 300, status: 'low', backorders: 0 },
    { name: 'Storage Unit Iota', stock: Math.floor(Math.random() * 80) + 130, maxStock: 2184, reorderPoint: 400, status: 'low', backorders: 0 },
    
    // Good Stock Items (Green Status)
    { name: 'Power Supply Kappa', stock: Math.floor(Math.random() * 200) + 800, maxStock: 2856, reorderPoint: 200, status: 'good', backorders: 0 },
    { name: 'Interface Card Lambda', stock: Math.floor(Math.random() * 400) + 1100, maxStock: 705, reorderPoint: 300, status: 'good', backorders: 0 },
    { name: 'Control Module Mu', stock: Math.floor(Math.random() * 500) + 1900, maxStock: 3456, reorderPoint: 150, status: 'good', backorders: 0 },
    { name: 'Signal Processor Nu', stock: Math.floor(Math.random() * 600) + 2500, maxStock: 4123, reorderPoint: 400, status: 'good', backorders: 0 },
    { name: 'Data Router Xi', stock: Math.floor(Math.random() * 100) + 650, maxStock: 987, reorderPoint: 180, status: 'good', backorders: 0 }
  ];
  
  // Add the demo scenarios first
  demoScenarios.forEach((scenario, i) => {
    const dailyDemand = Math.floor(scenario.reorderPoint / 10) + 5;
    
    items.push({
      id: nanoid(),
      sku: `SKU-${(i + 1).toString().padStart(4, '0')}`,
      name: scenario.name,
      currentStock: scenario.stock,
      stock: scenario.stock,
      maxStock: scenario.maxStock,
      reorderPoint: scenario.reorderPoint,
      dailyDemand,
      supplierETA_days: Math.floor(Math.random() * 20) + 5,
      backorders: scenario.backorders,
      unitCost: Math.floor(Math.random() * 500) + 50,
      category: i < 5 ? 'Electronics' : i < 10 ? 'Components' : 'Electronics',
      subcategory: 'Standard',
      supplier: suppliers[Math.floor(Math.random() * suppliers.length)],
      location: locations[Math.floor(Math.random() * locations.length)],
      avgMonthlyUsage: dailyDemand * 30,
      peakSeason: ['Q1', 'Q2', 'Q3', 'Q4'][Math.floor(Math.random() * 4)],
      turnoverRate: Math.floor(Math.random() * 10) + 2,
      qualityRating: Math.floor(Math.random() * 2) + 4,
      defectRate: Math.random() * 0.1,
      lastOrderDate: new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000).toISOString(),
      status: scenario.status
    });
  });
  
  // Add more variety for robust testing
  const additionalVarietyItems = [
    { name: 'Smart Sensor Array', status: 'critical', stockMultiplier: 0.05 },
    { name: 'Industrial Motor Unit', status: 'critical', stockMultiplier: 0.08 },
    { name: 'Precision Gauge Kit', status: 'low', stockMultiplier: 0.3 },
    { name: 'Network Switch Module', status: 'low', stockMultiplier: 0.4 },
    { name: 'Backup Power Cell', status: 'good', stockMultiplier: 1.2 },
    { name: 'Safety Override Panel', status: 'good', stockMultiplier: 1.8 },
    { name: 'Temperature Regulator', status: 'critical', stockMultiplier: 0.1 },
    { name: 'Pressure Valve Assembly', status: 'low', stockMultiplier: 0.6 },
    { name: 'Communication Hub', status: 'good', stockMultiplier: 2.0 },
    { name: 'Diagnostic Tool Set', status: 'good', stockMultiplier: 1.5 }
  ];

  // Add variety items
  additionalVarietyItems.forEach((variety, i) => {
    if (items.length >= 156) return;
    
    const baseIndex = demoScenarios.length + i;
    const dailyDemand = Math.floor(Math.random() * 30) + 8;
    const reorderPoint = dailyDemand * (Math.floor(Math.random() * 12) + 6);
    const maxStock = reorderPoint * (Math.floor(Math.random() * 4) + 2);
    const currentStock = Math.floor(reorderPoint * variety.stockMultiplier);
    const backorders = variety.status === 'critical' ? Math.floor(Math.random() * dailyDemand * 2) + 5 : 
                      variety.status === 'low' ? Math.floor(Math.random() * dailyDemand) : 0;
    
    items.push({
      id: nanoid(),
      sku: `SKU-${(baseIndex + 1).toString().padStart(4, '0')}`,
      name: variety.name,
      currentStock,
      stock: currentStock,
      maxStock,
      reorderPoint,
      dailyDemand,
      supplierETA_days: Math.floor(Math.random() * 25) + 7,
      backorders,
      unitCost: Math.floor(Math.random() * 800) + 100,
      category: categories[Math.floor(Math.random() * categories.length)],
      subcategory: 'Industrial',
      supplier: suppliers[Math.floor(Math.random() * suppliers.length)],
      location: locations[Math.floor(Math.random() * locations.length)],
      avgMonthlyUsage: dailyDemand * 30,
      peakSeason: ['Q1', 'Q2', 'Q3', 'Q4'][Math.floor(Math.random() * 4)],
      turnoverRate: Math.floor(Math.random() * 15) + 3,
      qualityRating: Math.floor(Math.random() * 2) + 4,
      defectRate: Math.random() * 0.05,
      lastOrderDate: new Date(Date.now() - Math.floor(Math.random() * 120) * 24 * 60 * 60 * 1000).toISOString(),
      status: variety.status
    });
  });

  // Fill the rest with random items to reach 156 total
  for (let i = items.length; i < 156; i++) {
    const dailyDemand = Math.floor(Math.random() * 50) + 5;
    const reorderPoint = dailyDemand * (Math.floor(Math.random() * 10) + 5);
    const maxStock = reorderPoint * (Math.floor(Math.random() * 3) + 2);
    const currentStock = Math.floor(Math.random() * maxStock);
    const backorders = currentStock < reorderPoint ? Math.floor(Math.random() * dailyDemand * 3) : 0;
    
    let status = 'good';
    if (currentStock <= reorderPoint * 0.2) {
      status = 'critical';
    } else if (currentStock <= reorderPoint) {
      status = 'low';
    }
    
    items.push({
      id: nanoid(),
      sku: `SKU-${(i + 1).toString().padStart(4, '0')}`,
      name: `${productNames[i % productNames.length]} ${i > 11 ? `v${Math.floor(i/12) + 1}` : ''}`,
      currentStock: currentStock,
      stock: currentStock,
      maxStock,
      reorderPoint,
      dailyDemand,
      supplierETA_days: Math.floor(Math.random() * 20) + 5,
      backorders,
      unitCost: Math.floor(Math.random() * 500) + 10,
      category: categories[Math.floor(Math.random() * categories.length)],
      subcategory: 'Standard',
      supplier: suppliers[Math.floor(Math.random() * suppliers.length)],
      location: locations[Math.floor(Math.random() * locations.length)],
      avgMonthlyUsage: dailyDemand * 30,
      peakSeason: ['Q1', 'Q2', 'Q3', 'Q4'][Math.floor(Math.random() * 4)],
      turnoverRate: Math.floor(Math.random() * 10) + 2,
      qualityRating: Math.floor(Math.random() * 2) + 4,
      defectRate: Math.random() * 0.1,
      lastOrderDate: new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000).toISOString(),
      status
    });
  }
  
  return items;
};

export const seedInventory = generateInventory();