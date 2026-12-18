import dayjs from 'dayjs';

const today = dayjs();
const d = (offsetDays, hour = 10, minute = 0) =>
  today.subtract(offsetDays, 'day').hour(hour).minute(minute).second(0).format('YYYY-MM-DDTHH:mm:ss');
const dateOnly = (offsetDays) => today.subtract(offsetDays, 'day').format('YYYY-MM-DD');

export const defaultSettings = {
  companyName: 'Pure Water Management',
  logoText: 'Pure Water',
  phone: '+92 21 3498 2200',
  email: 'info@purewater.pk',
  address: 'Plot 12, Block B, North Nazimabad, Karachi',
  price19: 350,
  price12: 220,
  defaultDeliveryCharges: 0,
  defaultAdditionalCharges: 0,
  currency: 'PKR',
  currencySymbol: 'Rs.',
  dateFormat: 'DD MMM YYYY',
  themeMode: 'light',
  notifications: {
    lowStock: true,
    outstandingBalances: true,
    dailySummary: true,
  },
};

const customers = [
  { id: 'CUS-0001', name: 'Ahmed Khan', phone: '0301-2345678', altPhone: '0333-2109876', address: 'House 14, Street 5, F.B. Area Block 7', area: 'F.B. Area', registrationDate: '2025-11-10', notes: 'Prefers morning delivery before 10 AM.', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0002', name: 'Muhammad Ali', phone: '0321-4567890', altPhone: '', address: 'Flat 302, Al-Rehman Heights, Gulshan-e-Iqbal Block 13-D', area: 'Gulshan-e-Iqbal', registrationDate: '2025-11-15', notes: 'Office and home delivery.', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0003', name: 'Usman Raza', phone: '0333-5678901', altPhone: '0300-8877665', address: 'House 88, Lane 3, DHA Phase 5', area: 'DHA Phase 5', registrationDate: '2025-11-20', notes: '', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0004', name: 'Bilal Siddiqui', phone: '0345-6789012', altPhone: '', address: 'Shop 4, Tariq Road Market', area: 'PECHS', registrationDate: '2025-12-01', notes: 'Commercial customer, weekly bulk order.', status: 'Active', openingBalance: 500 },
  { id: 'CUS-0005', name: 'Hassan Farooq', phone: '0312-7890123', altPhone: '', address: 'House 22, Sector 11-A, North Karachi', area: 'North Karachi', registrationDate: '2025-12-05', notes: '', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0006', name: 'Imran Malik', phone: '0300-8901234', altPhone: '0322-9988776', address: 'House 9, KDA Scheme 1, Karsaz', area: 'Karsaz', registrationDate: '2025-12-10', notes: 'Gate code 4422.', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0007', name: 'Saad Ahmed', phone: '0334-9012345', altPhone: '', address: 'Apartment 7B, Creek Vista, DHA Phase 8', area: 'DHA Phase 8', registrationDate: '2025-12-18', notes: 'Call before arrival.', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0008', name: 'Farhan Sheikh', phone: '0302-1122334', altPhone: '', address: 'House 55, Block M, North Nazimabad', area: 'North Nazimabad', registrationDate: '2026-01-02', notes: '', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0009', name: 'Ayesha Noor', phone: '0321-2233445', altPhone: '', address: 'House 3, Block 2, Clifton', area: 'Clifton', registrationDate: '2026-01-05', notes: 'Household use only.', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0010', name: 'Zain Abbas', phone: '0335-3344556', altPhone: '', address: 'Flat 12, Rufi Paradise, Gulistan-e-Johar Block 18', area: 'Gulistan-e-Johar', registrationDate: '2026-01-08', notes: '', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0011', name: 'Kamran Hussain', phone: '0313-4455667', altPhone: '', address: 'House 101, Sector 15-B, Buffer Zone', area: 'Buffer Zone', registrationDate: '2026-01-12', notes: '', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0012', name: 'Noman Iqbal', phone: '0305-5566778', altPhone: '', address: 'Office 2, Mezzanine Floor, Bahadurabad', area: 'Bahadurabad', registrationDate: '2026-01-15', notes: 'Office delivery, Mon-Sat.', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0013', name: 'Rizwan Tariq', phone: '0346-6677889', altPhone: '', address: 'House 77, Model Colony, Malir', area: 'Malir', registrationDate: '2026-01-20', notes: '', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0014', name: 'Shoaib Akhtar', phone: '0311-7788990', altPhone: '', address: 'House 19, PIB Colony', area: 'PIB Colony', registrationDate: '2026-01-25', notes: 'Pays at month end.', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0015', name: 'Fahad Mustafa', phone: '0308-8899001', altPhone: '', address: 'Bungalow 5, Zamzama, DHA Phase 5', area: 'DHA Phase 5', registrationDate: '2026-02-01', notes: 'High volume customer.', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0016', name: 'Danish Qureshi', phone: '0322-9900112', altPhone: '', address: 'House 40, SMCHS Block B', area: 'SMCHS', registrationDate: '2026-02-05', notes: '', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0017', name: 'Hira Fatima', phone: '0336-1011121', altPhone: '', address: 'Flat 8, Sana Terrace, Gulshan-e-Iqbal Block 4', area: 'Gulshan-e-Iqbal', registrationDate: '2026-02-10', notes: '', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0018', name: 'Tariq Mehmood', phone: '0307-1213141', altPhone: '', address: 'House 6, Orangi Town Sector 11', area: 'Orangi Town', registrationDate: '2026-02-14', notes: 'Afternoon delivery preferred.', status: 'Inactive', openingBalance: 0 },
  { id: 'CUS-0019', name: 'Asad Ullah', phone: '0315-1415161', altPhone: '', address: 'Shop 12, Saddar Mobile Market', area: 'Saddar', registrationDate: '2026-02-20', notes: 'Shop use.', status: 'Active', openingBalance: 0 },
  { id: 'CUS-0020', name: 'Waleed Anwar', phone: '0324-1617181', altPhone: '', address: 'House 31, Block H, North Nazimabad', area: 'North Nazimabad', registrationDate: '2026-03-01', notes: 'New customer.', status: 'Active', openingBalance: 0 },
];

const riders = [
  { id: 'RDR-0001', name: 'Muhammad Asif', phone: '0301-1112233', address: 'House 2, Liaquatabad No. 4, Karachi', joiningDate: '2025-10-01', status: 'Active', notes: 'Covers North Nazimabad / F.B. Area.' },
  { id: 'RDR-0002', name: 'Shahid Hussain', phone: '0321-2223344', address: 'House 18, Korangi Sector 4, Karachi', joiningDate: '2025-10-15', status: 'Active', notes: 'Covers DHA / Clifton / PECHS.' },
  { id: 'RDR-0003', name: 'Kashif Raza', phone: '0333-3334455', address: 'House 9, Gulshan-e-Iqbal Block 10, Karachi', joiningDate: '2025-11-01', status: 'Active', notes: 'Covers Gulshan / Johar / Bahadurabad.' },
  { id: 'RDR-0004', name: 'Naveed Ali', phone: '0345-4445566', address: 'House 45, North Karachi Sector 7-D', joiningDate: '2025-11-20', status: 'Active', notes: 'Covers North Karachi / Buffer Zone / Orangi.' },
  { id: 'RDR-0005', name: 'Waseem Akram', phone: '0312-5556677', address: 'House 7, Malir Colony, Karachi', joiningDate: '2026-01-05', status: 'Inactive', notes: 'On leave.' },
];

// Helper to create delivery record with consistent totals
let deliveryCounter = 1;
const mkDelivery = ({ offset, hour, minute, customerId, riderId, qty19, qty12, emptyReturn19, emptyReturn12, deliveryCharges = 0, additionalCharges = 0, status = 'Delivered', notes = '' }) => {
  const price19 = defaultSettings.price19;
  const price12 = defaultSettings.price12;
  const totalLitres = qty19 * 19 + qty12 * 12;
  const totalAmount = qty19 * price19 + qty12 * price12 + Number(deliveryCharges) + Number(additionalCharges);
  const id = `DLV-${String(deliveryCounter++).padStart(4, '0')}`;
  return {
    id,
    date: d(offset, hour, minute),
    customerId,
    riderId,
    qty19,
    qty12,
    emptyReturn19,
    emptyReturn12,
    price19,
    price12,
    deliveryCharges,
    additionalCharges,
    totalLitres,
    totalAmount,
    status,
    notes,
    createdAt: d(offset, hour, minute),
  };
};

const deliveries = [
  // Older month / history
  mkDelivery({ offset: 32, hour: 9, minute: 15, customerId: 'CUS-0001', riderId: 'RDR-0001', qty19: 2, qty12: 0, emptyReturn19: 2, emptyReturn12: 0, status: 'Delivered', notes: 'Regular order' }),
  mkDelivery({ offset: 30, hour: 10, minute: 0, customerId: 'CUS-0002', riderId: 'RDR-0003', qty19: 1, qty12: 2, emptyReturn19: 1, emptyReturn12: 1, status: 'Delivered' }),
  mkDelivery({ offset: 28, hour: 11, minute: 30, customerId: 'CUS-0003', riderId: 'RDR-0002', qty19: 3, qty12: 0, emptyReturn19: 2, emptyReturn12: 0, status: 'Delivered' }),
  mkDelivery({ offset: 25, hour: 9, minute: 45, customerId: 'CUS-0004', riderId: 'RDR-0002', qty19: 5, qty12: 2, emptyReturn19: 4, emptyReturn12: 2, status: 'Delivered', notes: 'Bulk shop order' }),
  mkDelivery({ offset: 22, hour: 12, minute: 0, customerId: 'CUS-0005', riderId: 'RDR-0004', qty19: 1, qty12: 1, emptyReturn19: 1, emptyReturn12: 1, status: 'Delivered' }),
  mkDelivery({ offset: 20, hour: 10, minute: 30, customerId: 'CUS-0006', riderId: 'RDR-0003', qty19: 2, qty12: 0, emptyReturn19: 2, emptyReturn12: 0, status: 'Delivered' }),
  mkDelivery({ offset: 18, hour: 13, minute: 0, customerId: 'CUS-0007', riderId: 'RDR-0002', qty19: 2, qty12: 2, emptyReturn19: 2, emptyReturn12: 2, status: 'Delivered' }),
  mkDelivery({ offset: 16, hour: 9, minute: 0, customerId: 'CUS-0008', riderId: 'RDR-0001', qty19: 2, qty12: 0, emptyReturn19: 1, emptyReturn12: 0, status: 'Delivered' }),
  mkDelivery({ offset: 15, hour: 11, minute: 0, customerId: 'CUS-0009', riderId: 'RDR-0002', qty19: 1, qty12: 1, emptyReturn19: 1, emptyReturn12: 1, status: 'Delivered' }),
  mkDelivery({ offset: 14, hour: 16, minute: 0, customerId: 'CUS-0010', riderId: 'RDR-0003', qty19: 1, qty12: 2, emptyReturn19: 1, emptyReturn12: 0, status: 'Delivered' }),
  // Recent
  mkDelivery({ offset: 12, hour: 10, minute: 15, customerId: 'CUS-0011', riderId: 'RDR-0004', qty19: 2, qty12: 0, emptyReturn19: 2, emptyReturn12: 0, status: 'Delivered' }),
  mkDelivery({ offset: 11, hour: 9, minute: 30, customerId: 'CUS-0012', riderId: 'RDR-0003', qty19: 3, qty12: 1, emptyReturn19: 3, emptyReturn12: 1, status: 'Delivered', notes: 'Office order' }),
  mkDelivery({ offset: 10, hour: 14, minute: 0, customerId: 'CUS-0013', riderId: 'RDR-0004', qty19: 1, qty12: 0, emptyReturn19: 0, emptyReturn12: 0, status: 'Delivered' }),
  mkDelivery({ offset: 9, hour: 11, minute: 45, customerId: 'CUS-0014', riderId: 'RDR-0001', qty19: 2, qty12: 0, emptyReturn19: 2, emptyReturn12: 0, status: 'Delivered' }),
  mkDelivery({ offset: 8, hour: 10, minute: 0, customerId: 'CUS-0015', riderId: 'RDR-0002', qty19: 4, qty12: 2, emptyReturn19: 3, emptyReturn12: 2, status: 'Delivered', notes: 'Bungalow delivery' }),
  mkDelivery({ offset: 7, hour: 13, minute: 30, customerId: 'CUS-0016', riderId: 'RDR-0002', qty19: 1, qty12: 1, emptyReturn19: 1, emptyReturn12: 1, status: 'Delivered' }),
  mkDelivery({ offset: 6, hour: 9, minute: 0, customerId: 'CUS-0017', riderId: 'RDR-0003', qty19: 1, qty12: 2, emptyReturn19: 1, emptyReturn12: 2, status: 'Delivered' }),
  mkDelivery({ offset: 5, hour: 12, minute: 15, customerId: 'CUS-0019', riderId: 'RDR-0001', qty19: 2, qty12: 1, emptyReturn19: 2, emptyReturn12: 1, status: 'Delivered' }),
  mkDelivery({ offset: 4, hour: 10, minute: 45, customerId: 'CUS-0020', riderId: 'RDR-0001', qty19: 2, qty12: 0, emptyReturn19: 0, emptyReturn12: 0, status: 'Delivered', notes: 'First delivery, cans kept by customer' }),
  mkDelivery({ offset: 3, hour: 15, minute: 0, customerId: 'CUS-0001', riderId: 'RDR-0001', qty19: 2, qty12: 0, emptyReturn19: 2, emptyReturn12: 0, status: 'Delivered' }),
  mkDelivery({ offset: 3, hour: 11, minute: 0, customerId: 'CUS-0002', riderId: 'RDR-0003', qty19: 1, qty12: 1, emptyReturn19: 1, emptyReturn12: 2, status: 'Delivered', notes: 'Returned extra empty 12L from last time' }),
  mkDelivery({ offset: 2, hour: 10, minute: 30, customerId: 'CUS-0004', riderId: 'RDR-0002', qty19: 4, qty12: 0, emptyReturn19: 4, emptyReturn12: 0, status: 'Delivered' }),
  mkDelivery({ offset: 2, hour: 13, minute: 0, customerId: 'CUS-0010', riderId: 'RDR-0003', qty19: 0, qty12: 3, emptyReturn19: 0, emptyReturn12: 2, status: 'Delivered' }),
  mkDelivery({ offset: 1, hour: 9, minute: 30, customerId: 'CUS-0003', riderId: 'RDR-0002', qty19: 2, qty12: 0, emptyReturn19: 3, emptyReturn12: 0, status: 'Delivered', notes: 'Returned previous pending can too' }),
  mkDelivery({ offset: 1, hour: 11, minute: 15, customerId: 'CUS-0011', riderId: 'RDR-0004', qty19: 1, qty12: 1, emptyReturn19: 1, emptyReturn12: 1, status: 'Delivered' }),
  // Today / active
  mkDelivery({ offset: 0, hour: 9, minute: 0, customerId: 'CUS-0001', riderId: 'RDR-0001', qty19: 2, qty12: 0, emptyReturn19: 2, emptyReturn12: 0, status: 'Delivered' }),
  mkDelivery({ offset: 0, hour: 10, minute: 30, customerId: 'CUS-0012', riderId: 'RDR-0003', qty19: 2, qty12: 1, emptyReturn19: 2, emptyReturn12: 1, status: 'In Progress' }),
  mkDelivery({ offset: 0, hour: 11, minute: 30, customerId: 'CUS-0015', riderId: 'RDR-0002', qty19: 3, qty12: 2, emptyReturn19: 0, emptyReturn12: 0, status: 'Assigned' }),
  mkDelivery({ offset: 0, hour: 13, minute: 0, customerId: 'CUS-0008', riderId: 'RDR-0001', qty19: 1, qty12: 1, emptyReturn19: 1, emptyReturn12: 0, status: 'Pending' }),
  mkDelivery({ offset: 5, hour: 16, minute: 0, customerId: 'CUS-0018', riderId: 'RDR-0004', qty19: 1, qty12: 0, emptyReturn19: 0, emptyReturn12: 0, status: 'Cancelled', notes: 'Customer unavailable' }),
];

const payments = [
  { id: 'PMT-0001', customerId: 'CUS-0001', date: dateOnly(31), amount: 700, method: 'Cash', reference: '', receivedBy: 'Admin', receivedByRiderId: 'RDR-0001', notes: 'Payment for previous delivery', createdAt: d(31, 12, 0) },
  { id: 'PMT-0002', customerId: 'CUS-0002', date: dateOnly(29), amount: 790, method: 'Easypaisa', reference: 'EP-882190', receivedBy: 'Admin', receivedByRiderId: '', notes: '', createdAt: d(29, 14, 0) },
  { id: 'PMT-0003', customerId: 'CUS-0003', date: dateOnly(27), amount: 500, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0002', notes: 'Partial payment', createdAt: d(27, 13, 0) },
  { id: 'PMT-0004', customerId: 'CUS-0004', date: dateOnly(24), amount: 2000, method: 'Bank Transfer', reference: 'HBL-TRX-5521', receivedBy: 'Admin', receivedByRiderId: '', notes: 'Bulk order partial', createdAt: d(24, 16, 0) },
  { id: 'PMT-0005', customerId: 'CUS-0005', date: dateOnly(22), amount: 570, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0004', notes: '', createdAt: d(22, 15, 0) },
  { id: 'PMT-0006', customerId: 'CUS-0006', date: dateOnly(20), amount: 700, method: 'JazzCash', reference: 'JC-11029', receivedBy: 'Admin', receivedByRiderId: '', notes: '', createdAt: d(20, 18, 0) },
  { id: 'PMT-0007', customerId: 'CUS-0007', date: dateOnly(18), amount: 1140, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0002', notes: '', createdAt: d(18, 14, 0) },
  { id: 'PMT-0008', customerId: 'CUS-0008', date: dateOnly(15), amount: 700, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0001', notes: '', createdAt: d(15, 12, 0) },
  { id: 'PMT-0009', customerId: 'CUS-0009', date: dateOnly(14), amount: 570, method: 'Easypaisa', reference: 'EP-991201', receivedBy: 'Admin', receivedByRiderId: '', notes: '', createdAt: d(14, 17, 0) },
  { id: 'PMT-0010', customerId: 'CUS-0010', date: dateOnly(13), amount: 500, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0003', notes: 'Partial', createdAt: d(13, 16, 0) },
  { id: 'PMT-0011', customerId: 'CUS-0011', date: dateOnly(12), amount: 700, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0004', notes: '', createdAt: d(12, 13, 0) },
  { id: 'PMT-0012', customerId: 'CUS-0012', date: dateOnly(10), amount: 1270, method: 'Bank Transfer', reference: 'UBL-77321', receivedBy: 'Admin', receivedByRiderId: '', notes: 'Office monthly payment', createdAt: d(10, 11, 0) },
  { id: 'PMT-0013', customerId: 'CUS-0013', date: dateOnly(9), amount: 350, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0004', notes: '', createdAt: d(9, 15, 0) },
  { id: 'PMT-0014', customerId: 'CUS-0014', date: dateOnly(8), amount: 700, method: 'JazzCash', reference: 'JC-22018', receivedBy: 'Admin', receivedByRiderId: '', notes: '', createdAt: d(8, 19, 0) },
  { id: 'PMT-0015', customerId: 'CUS-0015', date: dateOnly(7), amount: 1500, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0002', notes: 'Partial payment', createdAt: d(7, 16, 0) },
  { id: 'PMT-0016', customerId: 'CUS-0016', date: dateOnly(6), amount: 570, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0002', notes: '', createdAt: d(6, 14, 0) },
  { id: 'PMT-0017', customerId: 'CUS-0017', date: dateOnly(5), amount: 790, method: 'Easypaisa', reference: 'EP-334500', receivedBy: 'Admin', receivedByRiderId: '', notes: '', createdAt: d(5, 18, 0) },
  { id: 'PMT-0018', customerId: 'CUS-0019', date: dateOnly(4), amount: 920, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0001', notes: '', createdAt: d(4, 13, 0) },
  { id: 'PMT-0019', customerId: 'CUS-0004', date: dateOnly(2), amount: 1400, method: 'Bank Transfer', reference: 'HBL-TRX-5590', receivedBy: 'Admin', receivedByRiderId: '', notes: 'Second installment', createdAt: d(2, 10, 0) },
  { id: 'PMT-0020', customerId: 'CUS-0001', date: dateOnly(0), amount: 700, method: 'Cash', reference: '', receivedBy: 'Rider', receivedByRiderId: 'RDR-0001', notes: 'Today collection', createdAt: d(0, 9, 45) },
];

const expenses = [
  { id: 'EXP-0001', title: 'Fuel for delivery vans', category: 'Fuel', amount: 4500, date: dateOnly(25), paymentMethod: 'Cash', description: 'Petrol for 2 vans', receiptRef: 'FUEL-1021', createdAt: d(25, 9, 0) },
  { id: 'EXP-0002', title: 'Rider salary - Asif', category: 'Rider Salaries', amount: 35000, date: dateOnly(24), paymentMethod: 'Bank Transfer', description: 'Monthly salary', receiptRef: 'SAL-JAN-ASIF', createdAt: d(24, 10, 0) },
  { id: 'EXP-0003', title: 'Rider salary - Shahid', category: 'Rider Salaries', amount: 35000, date: dateOnly(24), paymentMethod: 'Bank Transfer', description: 'Monthly salary', receiptRef: 'SAL-JAN-SHAHID', createdAt: d(24, 10, 5) },
  { id: 'EXP-0004', title: 'RO plant filter replacement', category: 'Water Production', amount: 8500, date: dateOnly(20), paymentMethod: 'Cash', description: 'Replaced sediment and carbon filters', receiptRef: 'WP-220', createdAt: d(20, 12, 0) },
  { id: 'EXP-0005', title: 'Electricity bill', category: 'Electricity', amount: 18600, date: dateOnly(18), paymentMethod: 'Bank Transfer', description: 'K-Electric monthly bill', receiptRef: 'KE-884210', createdAt: d(18, 11, 0) },
  { id: 'EXP-0006', title: 'Van maintenance', category: 'Vehicle Maintenance', amount: 6200, date: dateOnly(15), paymentMethod: 'Cash', description: 'Oil change and brake service', receiptRef: 'VM-331', createdAt: d(15, 14, 0) },
  { id: 'EXP-0007', title: 'New 19L cans purchase', category: 'Can Purchasing', amount: 24000, date: dateOnly(14), paymentMethod: 'Bank Transfer', description: 'Purchased 30 new 19L cans', receiptRef: 'CAN-19-030', createdAt: d(14, 13, 0) },
  { id: 'EXP-0008', title: 'Fuel refill', category: 'Fuel', amount: 3800, date: dateOnly(10), paymentMethod: 'Cash', description: 'Van fuel', receiptRef: 'FUEL-1034', createdAt: d(10, 9, 30) },
  { id: 'EXP-0009', title: 'Office stationery', category: 'Office Expenses', amount: 1200, date: dateOnly(9), paymentMethod: 'Cash', description: 'Register, invoices, pens', receiptRef: '', createdAt: d(9, 10, 0) },
  { id: 'EXP-0010', title: 'Water treatment chemicals', category: 'Water Production', amount: 5500, date: dateOnly(7), paymentMethod: 'Cash', description: 'Chlorine and minerals', receiptRef: 'WP-229', createdAt: d(7, 12, 0) },
  { id: 'EXP-0011', title: 'Rider salary - Kashif', category: 'Rider Salaries', amount: 33000, date: dateOnly(5), paymentMethod: 'Bank Transfer', description: 'Monthly salary', receiptRef: 'SAL-FEB-KASHIF', createdAt: d(5, 10, 0) },
  { id: 'EXP-0012', title: 'Fuel refill', category: 'Fuel', amount: 4200, date: dateOnly(3), paymentMethod: 'Cash', description: 'Petrol for delivery route', receiptRef: 'FUEL-1041', createdAt: d(3, 9, 15) },
  { id: 'EXP-0013', title: 'Can caps and seals', category: 'Equipment', amount: 2800, date: dateOnly(2), paymentMethod: 'Cash', description: 'Caps and shrink seals', receiptRef: 'EQ-088', createdAt: d(2, 15, 0) },
  { id: 'EXP-0014', title: 'New 12L cans purchase', category: 'Can Purchasing', amount: 15000, date: dateOnly(1), paymentMethod: 'Bank Transfer', description: 'Purchased 25 new 12L cans', receiptRef: 'CAN-12-025', createdAt: d(1, 13, 0) },
  { id: 'EXP-0015', title: 'Loading helper daily wages', category: 'Other Expenses', amount: 1500, date: dateOnly(0), paymentMethod: 'Cash', description: 'Helper for loading/unloading', receiptRef: '', createdAt: d(0, 8, 30) },
];

// Inventory - consistent with deliveries:
// Compute customers holding from completed deliveries
const completed = deliveries.filter((del) => del.status === 'Delivered');
const held19 = completed.reduce((a, x) => a + (Number(x.qty19) - Number(x.emptyReturn19)), 0);
const held12 = completed.reduce((a, x) => a + (Number(x.qty12) - Number(x.emptyReturn12)), 0);
// For in-progress/assigned deliveries, cans are "with riders" (out for delivery) - simple approximation
const outForDelivery19 = deliveries.filter((del) => ['Assigned', 'In Progress'].includes(del.status)).reduce((a, x) => a + Number(x.qty19 || 0), 0);
const outForDelivery12 = deliveries.filter((del) => ['Assigned', 'In Progress'].includes(del.status)).reduce((a, x) => a + Number(x.qty12 || 0), 0);

const inventory = [
  {
    size: '19L',
    totalFull: 180,
    totalEmpty: 160,
    fullAvailable: 180 - held19 - outForDelivery19,
    emptyAvailable: 160 - 6 - 2, // minus damaged/missing
    withRiders: outForDelivery19,
    damaged: 6,
    missing: 2,
  },
  {
    size: '12L',
    totalFull: 120,
    totalEmpty: 105,
    fullAvailable: 120 - held12 - outForDelivery12,
    emptyAvailable: 105 - 3 - 1,
    withRiders: outForDelivery12,
    damaged: 3,
    missing: 1,
  },
];

const stockMovements = [
  { id: 'STM-0001', date: d(30, 8, 0), canSize: '19L', type: 'Stock Added', quantity: 30, reference: 'CAN-19-030', relatedName: 'Supplier', notes: 'New cans purchased' },
  { id: 'STM-0002', date: d(30, 8, 5), canSize: '12L', type: 'Stock Added', quantity: 25, reference: 'CAN-12-025', relatedName: 'Supplier', notes: 'New cans purchased' },
  { id: 'STM-0003', date: d(14, 9, 0), canSize: '19L', type: 'Stock Added', quantity: 30, reference: 'CAN-19-030', relatedName: 'Supplier', notes: 'Purchased 30 new 19L cans' },
  { id: 'STM-0004', date: d(10, 10, 0), canSize: '19L', type: 'Damaged', quantity: 2, reference: '', relatedName: 'Warehouse', notes: 'Cracked during handling' },
  { id: 'STM-0005', date: d(7, 11, 0), canSize: '12L', type: 'Damaged', quantity: 1, reference: '', relatedName: 'Warehouse', notes: 'Broken cap area' },
  { id: 'STM-0006', date: d(3, 9, 30), canSize: '19L', type: 'Full Sent Out', quantity: 2, reference: 'DLV-0020', relatedName: 'Ahmed Khan / Muhammad Asif', notes: 'Delivery dispatch' },
  { id: 'STM-0007', date: d(3, 16, 0), canSize: '19L', type: 'Empty Returned', quantity: 2, reference: 'DLV-0020', relatedName: 'Ahmed Khan / Muhammad Asif', notes: 'Empty cans received at warehouse' },
  { id: 'STM-0008', date: d(2, 10, 30), canSize: '19L', type: 'Full Sent Out', quantity: 4, reference: 'DLV-0022', relatedName: 'Bilal Siddiqui / Shahid Hussain', notes: 'Delivery dispatch' },
  { id: 'STM-0009', date: d(2, 12, 0), canSize: '19L', type: 'Empty Returned', quantity: 4, reference: 'DLV-0022', relatedName: 'Bilal Siddiqui / Shahid Hussain', notes: 'Empty cans received at warehouse' },
  { id: 'STM-0010', date: d(1, 13, 0), canSize: '12L', type: 'Stock Added', quantity: 25, reference: 'CAN-12-025', relatedName: 'Supplier', notes: 'Purchased 25 new 12L cans' },
  { id: 'STM-0011', date: d(0, 9, 0), canSize: '19L', type: 'Full Sent Out', quantity: 2, reference: 'DLV-0026', relatedName: 'Ahmed Khan / Muhammad Asif', notes: 'Delivery dispatch' },
  { id: 'STM-0012', date: d(0, 9, 40), canSize: '19L', type: 'Empty Returned', quantity: 2, reference: 'DLV-0026', relatedName: 'Ahmed Khan / Muhammad Asif', notes: 'Empty cans received at warehouse' },
];

const notifications = [
  { id: 'NTF-0001', type: 'warning', title: 'Low 12L empty stock', message: '12L empty cans available are below comfortable level after damages.', date: d(0, 8, 0), read: false },
  { id: 'NTF-0002', type: 'info', title: 'Outstanding balances', message: 'Several customers have pending balances. Review the Payments module.', date: d(0, 8, 5), read: false },
  { id: 'NTF-0003', type: 'success', title: 'Delivery completed', message: 'DLV-0026 delivered to Ahmed Khan by Muhammad Asif.', date: d(0, 9, 45), read: true },
];

export function createDemoData() {
  return {
    customers: JSON.parse(JSON.stringify(customers)),
    riders: JSON.parse(JSON.stringify(riders)),
    deliveries: JSON.parse(JSON.stringify(deliveries)),
    payments: JSON.parse(JSON.stringify(payments)),
    expenses: JSON.parse(JSON.stringify(expenses)),
    inventory: JSON.parse(JSON.stringify(inventory)),
    stockMovements: JSON.parse(JSON.stringify(stockMovements)),
    settings: JSON.parse(JSON.stringify(defaultSettings)),
    notifications: JSON.parse(JSON.stringify(notifications)),
  };
}
