// WhatsApp Business Platform Service for EABAY Super App
import { Order } from '../../types';
import { auth } from '../firebase';
import { getAuthHeaders } from '../authHeaders';

export class WhatsAppBusinessService {
  private readonly defaultHandle = '@eabay12';
  private readonly fallbackNumber = '27732154120';

  /**
   * Generates a direct WhatsApp link to customer support
   */
  public getSupportChatUrl(topic: string = 'General Inquiry', orderId?: string): string {
    const text = `Hello EABAY Support (${this.defaultHandle})! 👋\nI need assistance regarding: *${topic}*${orderId ? `\nOrder ID: #${orderId.slice(-6)}` : ''}\nPlatform: EABAY Super App`;
    return `https://wa.me/${this.fallbackNumber}?text=${encodeURIComponent(text)}`;
  }

  /**
   * Generates a direct WhatsApp link to place an order or message a restaurant/store.
   * Never substitutes EABAY customer support as the merchant's WhatsApp number.
   */
  public getMerchantChatUrl(merchantName: string, merchantPhone?: string, itemsSummary?: string): string {
    const phone = merchantPhone ? merchantPhone.replace(/\D/g, '') : '';
    if (!phone || phone === this.fallbackNumber) return '';
    const text = `Hi ${merchantName}! 🛒\nI am ordering via EABAY (${this.defaultHandle}).\n${itemsSummary ? `Items:\n${itemsSummary}` : 'Please confirm your menu availability.'}`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  /**
   * Generates formatted order confirmation for WhatsApp sharing
   */
  public getOrderShareUrl(order: Order, customerPhone?: string): string {
    const phone = customerPhone ? customerPhone.replace(/\D/g, '') : this.fallbackNumber;
    const itemsList = (order.items || [])
      .map(i => {
        const itemName = i.menuItem?.name || i.product?.name || (i as any).title || (i as any).name || 'Item';
        const itemPrice = i.itemTotal || (((i.menuItem?.price || i.product?.price || 0) * i.quantity));
        return `• ${i.quantity}x ${itemName} (${order.currency || 'R'} ${itemPrice.toFixed(2)})`;
      })
      .join('\n');

    const text = `🛍️ *EABAY ORDER CONFIRMATION #${order.id.slice(-6)}*\n` +
      `🏬 *Store:* ${order.restaurantName || order.shopName || 'EABAY Merchant'}\n` +
      `📍 *Deliver to:* ${order.deliveryAddress?.address || 'Customer Address'}\n\n` +
      `🍽️ *Items:*\n${itemsList}\n\n` +
      `💰 *Total:* ${order.currency || 'R'} ${order.totalAmount.toFixed(2)}\n` +
      `🛵 *Status:* ${order.status}\n` +
      `📱 *Official Social:* ${this.defaultHandle}`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  /**
   * Trigger backend notification dispatch simulation
   */
  public async sendOrderUpdateNotification(order: Order): Promise<boolean> {
    try {
      if (!auth.currentUser) {
        return false;
      }
      const headers = await getAuthHeaders();
      const res = await fetch('/api/whatsapp/send-order-update', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          orderId: order.id,
          customerPhone: (order.deliveryAddress as any)?.phone || this.fallbackNumber,
          customerName: order.customerName,
          status: order.status,
          totalAmount: order.totalAmount,
          currency: order.currency || 'ZAR',
          restaurantName: order.restaurantName || order.shopName
        })
      });
      if (!res.ok) return false;
      const data = await res.json();
      return Boolean(data.success);
    } catch {
      return false;
    }
  }
}

export const whatsAppBusinessService = new WhatsAppBusinessService();
