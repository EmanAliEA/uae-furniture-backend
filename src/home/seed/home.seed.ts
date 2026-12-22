import 'dotenv/config';
import type { CreateInput } from '@prisma/orm-postgres/orm-client';
import type { Contract } from '../../prisma/contract.d.js';
import { db } from '../../prisma/db.js';

async function seedHome() {
  await db.connect();

  const appUrl = (process.env['APP_URL'] ?? 'http://localhost:3000').replace(
    /\/+$/,
    '',
  );

  const contentEntries: Array<CreateInput<Contract, 'HomeContent'>> = [
    {
      key: 'hero',
      valueEn: {
        title: 'The Complete Furnishing Solution for Modern Properties',
        subtitle:
          'Curated furniture packages tailored to your space and budget, with complete delivery and building access management.',
        imageUrl: `${appUrl}/uploads/home/hero.png`,
        badges: [
          {
            icon: 'building',
            label: 'BURJ VIEW PENTHOUSE COLLECTION',
            subtext: 'Downtown Dubai • 3-Bedroom Turnkey',
          },
          {
            icon: 'layers',
            label: 'MATERIAL INTEGRITY',
            subtext: 'Solid White Oak & French Bouclé',
          },
        ],
      },
      valueAr: {
        title: 'الحل المتكامل لتأثيث العقارات العصرية',
        subtitle:
          'باقات أثاث مختارة بعناية لتناسب مساحتك وميزانيتك، مع توصيل كامل وإدارة تصاريح الدخول للمباني.',
        imageUrl: `${appUrl}/uploads/home/hero.png`,
        badges: [
          {
            icon: 'building',
            label: 'مجموعة بنتهاوس إطلالة برج خليفة',
            subtext: 'وسط مدينة دبي • 3 غرف نوم جاهزة للتسليم',
          },
          {
            icon: 'layers',
            label: 'جودة الخامات',
            subtext: 'خشب البلوط الأبيض الطبيعي وبوكليه فرنسي',
          },
        ],
      },
    },
    {
      key: 'howItWorks',
      valueEn: {
        eyebrow: 'From empty to effortless',
        title: 'One order. One delivery. One finished home.',
        subtitle:
          'No coordinating five vendors or waiting all day for separate deliveries. We manage the details from selection to styling.',
        steps: [
          {
            order: '01',
            icon: 'home',
            title: 'Choose your package',
            description:
              'Filter by unit, budget and aesthetic to find your starting point.',
          },
          {
            order: '02',
            icon: 'building',
            title: 'Confirm building access',
            description:
              'We coordinate move-in permits, loading bays and lift bookings.',
          },
          {
            order: '03',
            icon: 'truck',
            title: 'Move into your home',
            description:
              'Our team delivers, assembles and places every piece in one visit.',
          },
        ],
      },
      valueAr: {
        eyebrow: 'من مساحة فارغة إلى منزل متكامل',
        title: 'طلب واحد. توصيل واحد. منزل جاهز للسكن.',
        subtitle:
          'لا حاجة للتنسيق مع عدة موردين أو الانتظار طوال اليوم لشحنات منفصلة. نتولى كافة التفاصيل من الاختيار حتى التنسيق.',
        steps: [
          {
            order: '01',
            icon: 'home',
            title: 'اختر باقتك',
            description:
              'صفّ حسب نوع الوحدة والميزانية والذوق للعثور على نقطة البداية.',
          },
          {
            order: '02',
            icon: 'building',
            title: 'تأكيد تصريح الدخول للمبنى',
            description: 'ننسّق تصاريح الانتقال ومناطق التحميل وحجوزات المصاعد.',
          },
          {
            order: '03',
            icon: 'truck',
            title: 'انتقل إلى منزلك',
            description:
              'يقوم فريقنا بالتوصيل والتركيب وتنسيق كل قطعة في زيارة واحدة.',
          },
        ],
      },
    },
    {
      key: 'b2bBanner',
      valueEn: {
        eyebrow: 'For owners & operators',
        title: 'Furnish one apartment or an entire portfolio.',
        description:
          'Consistent packages, consolidated invoicing, and dedicated installation management for landlords and short-term rental operators.',
      },
      valueAr: {
        eyebrow: 'لملّاك العقارات والمشغّلين',
        title: 'أثّث شقة واحدة أو محفظة عقارية كاملة.',
        description:
          'باقات متناسقة، وفواتير موحدة، وإدارة تركيب مخصصة لملّاك العقارات ومشغّلي الإيجار قصير المدى.',
      },
    },
    {
      key: 'testimonials',
      valueEn: {
        title: 'What Our Clients Say',
        subtitle: 'See how we helped people find their dream homes',
        items: [
          {
            quote:
              'Incredible experience! Customizing our new 2-bedroom apartment in Abu Dhabi was so intuitive. The interactive hotspot view helped me swap out pieces until the budget and style matched perfectly.',
            clientName: 'Karim Jenkins',
            clientRole: 'Resident (Abu Dhabi)',
            clientImageUrl: `${appUrl}/uploads/home/karim-jenkins.png`,
          },
        ],
      },
      valueAr: {
        title: 'ماذا يقول عملاؤنا',
        subtitle: 'اكتشف كيف ساعدنا عملاءنا في تجهيز منازل أحلامهم',
        items: [
          {
            quote:
              'تجربة رائعة! كان تخصيص شقتنا الجديدة المكونة من غرفتي نوم في أبوظبي سلساً للغاية. ساعدتني المعاينة التفاعلية على استبدال القطع حتى تطابقت الميزانية والذوق تماماً.',
            clientName: 'كريم جينكينز',
            clientRole: 'مقيم (أبوظبي)',
            clientImageUrl: `${appUrl}/uploads/home/karim-jenkins.png`,
          },
        ],
      },
    },
  ];

  for (const entry of contentEntries) {
    const existing = await db.orm.public.HomeContent.where({
      key: entry.key,
    }).first();
    if (existing) {
      await db.orm.public.HomeContent.where({ key: entry.key }).update({
        valueEn: entry.valueEn,
        valueAr: entry.valueAr,
      });
    } else {
      await db.orm.public.HomeContent.create(entry);
    }
  }

  console.log('Home seed completed.');
  await db.close();
}

await seedHome();
