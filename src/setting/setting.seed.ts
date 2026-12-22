import 'dotenv/config';
import type { CreateInput } from '@prisma/orm-postgres/orm-client';
import type { Contract } from '../prisma/contract.d.js';
import { db } from '../prisma/db.js';

async function seedFooterSetting() {
  await db.connect();

  const appUrl = (process.env['APP_URL'] ?? 'http://localhost:3000').replace(
    /\/+$/,
    '',
  );

  const socialLinks = {
    facebook: 'https://facebook.com/furnio',
    twitter: 'https://x.com/furnio',
    instagram: 'https://instagram.com/furnio',
    linkedin: 'https://linkedin.com/company/furnio',
    youtube: 'https://youtube.com/@furnio',
  };

  const contactInfo = {
    email: 'contact@company.com',
    phone: '+0201083543176',
  };

  const footerContent: Array<CreateInput<Contract, 'Setting'>> = [
    {
      key: 'brand',
      valueEn: {
        name: 'Furnio',
        tagline: 'From Empty Space to Ready Home.',
        logoUrl: `${appUrl}/uploads/setting/logo.png`,
      },
      valueAr: {
        name: 'فرنيو',
        tagline: 'من مساحة فارغة إلى بيت جاهز.',
        logoUrl: `${appUrl}/uploads/setting/logo.png`,
      },
    },
    {
      key: 'socialLinks',
      valueEn: socialLinks,
      valueAr: socialLinks,
    },
    {
      key: 'contact',
      valueEn: {
        ...contactInfo,
        address: '794 Ahmed Maher St, Cairo, 94102',
      },
      valueAr: {
        ...contactInfo,
        address: '794 شارع أحمد ماهر، القاهرة، 94102',
      },
    },
    {
      key: 'copyright',
      valueEn: {
        text: 'Copyright © 2026 Furnio. All Rights Reserved.',
      },
      valueAr: {
        text: 'جميع الحقوق محفوظة © 2026 فرنيو.',
      },
    },
  ];

  for (const entry of footerContent) {
    const existing = await db.orm.public.Setting.where({
      key: entry.key,
    }).first();
    if (existing) {
      await db.orm.public.Setting.where({ key: entry.key }).update({
        valueEn: entry.valueEn,
        valueAr: entry.valueAr,
      });
    } else {
      await db.orm.public.Setting.create(entry);
    }
  }

  console.log('Setting footer seed completed.');
  await db.close();
}

await seedFooterSetting();
