import { DisputeCase, CrossBorderShipmentDeclaration, CustomsTariffCode } from '../../types';

const INITIAL_DISPUTES: DisputeCase[] = [
  {
    id: 'disp-001',
    caseNumber: 'DISP-2026-891',
    orderNumber: 'EAB-2026-004419',
    orderId: 'ord-101',
    customerId: 'current-user',
    customerName: 'You (Verified Buyer)',
    merchantId: 'rest-1',
    merchantName: 'Mama Put Kitchen',
    type: 'ORDER_MISSING_ITEMS',
    claimAmount: 14.50,
    currency: '$',
    description: 'Order was missing 2x Jollof rice containers and side plantains as ordered. Driver delivered sealed bag with missing tape signature.',
    evidenceUrls: ['https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=300'],
    status: 'INVESTIGATING',
    createdAt: Date.now() - 1000 * 60 * 60 * 12,
    updatedAt: Date.now() - 1000 * 60 * 30,
    riskScore: 'LOW'
  },
  {
    id: 'disp-002',
    caseNumber: 'DISP-2026-784',
    orderNumber: 'EAB-2026-002911',
    orderId: 'ord-102',
    customerId: 'user-77',
    customerName: 'Kwanele Sithole',
    merchantId: 'shop-2',
    merchantName: 'TechHub Gadgets',
    type: 'DAMAGED_GOODS',
    claimAmount: 38.00,
    currency: '$',
    description: 'Wireless earbud charging case arrived with cracked hinge. Merchant refused direct return without original outer carton.',
    evidenceUrls: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=300'],
    status: 'RESOLVED_REFUND',
    resolutionSummary: 'EABAY Trust & Safety confirmed courier transit damage; customer full refund approved and merchant carrier insurance claim opened.',
    refundApprovedAmount: 38.00,
    createdAt: Date.now() - 1000 * 60 * 60 * 48,
    updatedAt: Date.now() - 1000 * 60 * 60 * 6,
    riskScore: 'LOW'
  }
];

export const TARIFF_CATALOG: CustomsTariffCode[] = [
  { hsCode: '8517.62', category: 'Telecommunications & Electronics', dutyRatePercent: 4.5, vatRatePercent: 15.0 },
  { hsCode: '6109.10', category: 'Apparel & Cotton T-Shirts', dutyRatePercent: 12.0, vatRatePercent: 15.0 },
  { hsCode: '0901.21', category: 'Roasted Coffee & Specialty Beans', dutyRatePercent: 0.0, vatRatePercent: 0.0 },
  { hsCode: '4901.99', category: 'Printed Books & Commercial Print', dutyRatePercent: 0.0, vatRatePercent: 15.0 },
  { hsCode: '3304.99', category: 'Skincare, Cosmetics & Organic Oils', dutyRatePercent: 6.0, vatRatePercent: 15.0 }
];

const INITIAL_DECLARATIONS: CrossBorderShipmentDeclaration[] = [
  {
    id: 'decl-01',
    declarationNumber: 'EXP-EAB-2026-0941',
    exportCountry: 'South Africa (ZA)',
    importCountry: 'Kenya (KE)',
    declaredValue: 240.00,
    currency: 'USD',
    tariffCode: '8517.62',
    dutyAmount: 10.80,
    vatAmount: 36.00,
    customsStatus: 'CLEARED',
    shipperName: 'Cape Tech Supplies Pty',
    consigneeName: 'Nairobi Mobile Solutions',
    filingDate: Date.now() - 1000 * 60 * 60 * 24 * 3
  },
  {
    id: 'decl-02',
    declarationNumber: 'EXP-EAB-2026-1184',
    exportCountry: 'United Kingdom (GB)',
    importCountry: 'Nigeria (NG)',
    declaredValue: 520.00,
    currency: 'USD',
    tariffCode: '6109.10',
    dutyAmount: 62.40,
    vatAmount: 78.00,
    customsStatus: 'INSPECTION',
    shipperName: 'London Urban Threads Ltd',
    consigneeName: 'Lagos Fashion Hub',
    filingDate: Date.now() - 1000 * 60 * 60 * 18
  }
];

class DisputeService {
  private disputes: DisputeCase[] = [...INITIAL_DISPUTES];
  private declarations: CrossBorderShipmentDeclaration[] = [...INITIAL_DECLARATIONS];

  public getDisputes(): DisputeCase[] {
    return [...this.disputes];
  }

  public getDeclarations(): CrossBorderShipmentDeclaration[] {
    return [...this.declarations];
  }

  public fileDispute(params: {
    orderNumber: string;
    orderId?: string;
    type: DisputeCase['type'];
    claimAmount: number;
    description: string;
    merchantName?: string;
  }): DisputeCase {
    const newCase: DisputeCase = {
      id: `disp-${Date.now()}`,
      caseNumber: `DISP-2026-${Math.floor(100 + Math.random() * 900)}`,
      orderNumber: params.orderNumber,
      orderId: params.orderId || params.orderNumber,
      customerId: 'current-user',
      customerName: 'You (Verified Buyer)',
      merchantId: 'merchant-default',
      merchantName: params.merchantName || 'EABAY Merchant',
      type: params.type,
      claimAmount: params.claimAmount,
      currency: '$',
      description: params.description,
      evidenceUrls: [],
      status: 'OPEN',
      riskScore: params.claimAmount > 100 ? 'MEDIUM' : 'LOW',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    this.disputes.unshift(newCase);
    return newCase;
  }

  public resolveDispute(caseId: string, resolution: 'REFUND' | 'REJECT', amount?: number) {
    const c = this.disputes.find(item => item.id === caseId);
    if (!c) return;
    if (resolution === 'REFUND') {
      c.status = 'RESOLVED_REFUND';
      c.refundApprovedAmount = amount || c.claimAmount;
      c.resolutionSummary = `Full refund of $${(amount || c.claimAmount).toFixed(2)} granted via EABAY Buyer Protection.`;
    } else {
      c.status = 'REJECTED';
      c.resolutionSummary = 'Claim closed after merchant proof of completed delivery was verified.';
    }
    c.updatedAt = Date.now();
  }
}

export const disputeService = new DisputeService();
