import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PushToken } from './entities/push-token.entity';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

@Injectable()
export class PushService {
  constructor(
    @InjectRepository(PushToken)
    private readonly pushTokenRepository: Repository<PushToken>,
  ) {}

  async registerToken(customerId: string, expoPushToken: string): Promise<void> {
    const normalized = expoPushToken.trim();
    if (!normalized || !normalized.startsWith('ExponentPushToken[')) {
      return;
    }
    const existing = await this.pushTokenRepository.findOne({
      where: { customerId, expoPushToken: normalized },
    });
    if (existing) {
      return;
    }
    const token = this.pushTokenRepository.create({
      customerId,
      expoPushToken: normalized,
    });
    await this.pushTokenRepository.save(token);
  }

  async getTokensByCustomerId(customerId: string): Promise<string[]> {
    const rows = await this.pushTokenRepository.find({
      where: { customerId },
      select: ['expoPushToken'],
    });
    return rows.map((r) => r.expoPushToken);
  }

  /**
   * Envoie une notification push via Expo à tous les appareils du client.
   * ✅ Inclut le badge (compteur) pour afficher le chiffre sur l'icône.
   * Ne lève pas d'erreur si l'envoi échoue (log uniquement).
   */
  async sendToCustomer(
    customerId: string,
    title: string,
    body: string,
    unreadCount?: number,
  ): Promise<void> {
    const tokens = await this.getTokensByCustomerId(customerId);
    if (tokens.length === 0) return;

    const messages = tokens.map((to) => ({
      to,
      title,
      body,
      sound: 'default' as const,
      badge: unreadCount ?? 1, // ✅ Affiche le chiffre sur l'icône (iOS + Android)
      data: { type: 'ORDER_UPDATE' },
      channelId: 'default',
    }));

    try {
      const res = await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'Accept-Encoding': 'gzip, deflate',
        },
        body: JSON.stringify(messages),
      });
      if (!res.ok) {
        const text = await res.text();
        console.error('[PushService] Expo push failed:', res.status, text);
      }
    } catch (err) {
      console.error('[PushService] Expo push error:', err);
    }
  }
}