import { commonEn } from './modules/common';
import { foodEn } from './modules/food';
import { marketplaceEn } from './modules/marketplace';
import { hotelsEn } from './modules/hotels';
import { jobsEn } from './modules/jobs';
import { servicesEn } from './modules/services';
import { packagesEn } from './modules/packages';
import { printingEn } from './modules/printing';
import { paymentsEn } from './modules/payments';
import { locationEn } from './modules/location';
import { accountEn } from './modules/account';
import { dashboardsEn } from './modules/dashboards';
import { validationEn } from './modules/validation';
import { notificationsEn } from './modules/notifications';
import { securityEn } from './modules/security';
import { supportEn } from './modules/support';

export const enLocale: Record<string, string> = {
  ...commonEn,
  ...foodEn,
  ...marketplaceEn,
  ...hotelsEn,
  ...jobsEn,
  ...servicesEn,
  ...packagesEn,
  ...printingEn,
  ...paymentsEn,
  ...locationEn,
  ...accountEn,
  ...dashboardsEn,
  ...validationEn,
  ...notificationsEn,
  ...securityEn,
  ...supportEn
};
