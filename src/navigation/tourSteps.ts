import type { TourStep } from '../components/GuidedTour';

type Tx = (tr: string, en: string) => string;

export const tourLabels = (tx: Tx) => ({
  next: tx('İleri', 'Next'),
  back: tx('Geri', 'Back'),
  done: tx('Başla', 'Get started'),
});

// Shown once on a member's first sign-in; every step points at a real control.
export const memberTourSteps = (tx: Tx): TourStep[] => [
  {
    tab: 'AdayMenu',
    title: tx('inno derneğine hoş geldin', 'Welcome to inno association'),
    body: tx(
      'Uygulamayı birkaç adımda birlikte tanıyalım. Her adımda vurgulanan tuşun ne işe yaradığını göreceksin.',
      'Let’s take a quick tour. Each step shows what the highlighted control does.',
    ),
  },
  {
    tab: 'AdayMenu',
    target: 'member.hero',
    title: tx('Başvurun', 'Your application'),
    body: tx(
      'Programın ve belge ilerlemen burada. "Belge yükle" eksik belgeye götürür, "Detayları gör" adımları ve son tarihleri açar.',
      'Your program and document progress. "Upload documents" opens the next missing one; "View details" shows steps and deadlines.',
    ),
  },
  {
    tab: 'AdayMenu',
    target: 'member.todo',
    title: tx('Yapılacaklar', 'To do'),
    body: tx(
      'Senden beklenen her şey kart olarak burada: eksik belgeler, kişisel bilgiler, Europass CV ve motivasyon mektubu. Kartta "Yükle" ile dosya seç, "Tara" ile kamerayla çek.',
      'Everything you still need to do: missing documents, personal details, Europass CV and motivation letter. Use "Upload" to pick a file or "Scan" to use the camera.',
    ),
  },
  {
    tab: 'AdayMenu',
    target: 'member.messages',
    title: tx('Dernekle yazış', 'Message the association'),
    body: tx(
      'Sorun olduğunda buradan derneğe yaz. Okunmamış yanıt varsa üstünde sayı görünür.',
      'Write to the association here. A number shows when there are unread replies.',
    ),
  },
  {
    tab: 'AdayEgitim',
    target: 'tab:AdayEgitim',
    title: tx('Başvurularım', 'Applications'),
    body: tx(
      'Atandığın programlar burada. Bir programa dokunarak aşamaları, gerekli belgeleri ve son tarihleri gör.',
      'Your programs. Tap one to see its stages, required documents and deadlines.',
    ),
  },
  {
    tab: 'AdayMesajlar',
    target: 'tab:AdayMesajlar',
    title: tx('Mesajlar', 'Messages'),
    body: tx(
      'Dernekle tüm yazışmaların burada. Yeni bir konu açabilir ya da gelen yanıtlara cevap verebilirsin.',
      'All your conversations with the association. Start a new topic or reply to answers.',
    ),
  },
  {
    tab: 'AdayProfil',
    target: 'tab:AdayProfil',
    title: tx('Profil', 'Profile'),
    body: tx(
      'Kişisel bilgilerin, CV’n, motivasyon mektubun ve ayarların burada. Bu kılavuzu da buradan tekrar açabilirsin.',
      'Your personal details, CV, motivation letter and settings. You can open this guide again from here.',
    ),
  },
  {
    tab: 'AdayMenu',
    target: 'tab:AdayMenu',
    title: tx('Hazırsın', 'You’re all set'),
    body: tx(
      'Ana sayfaya her zaman buradan dönebilirsin. Önce Yapılacaklar kartlarıyla başla.',
      'Come back to Home from here at any time. Start with the To do cards.',
    ),
  },
];

// Shown once on an admin's first sign-in.
export const adminTourSteps = (tx: Tx): TourStep[] => [
  {
    tab: 'AdminHome',
    title: tx('Yönetim paneline hoş geldiniz', 'Welcome to the admin app'),
    body: tx(
      'Uygulamayı birkaç adımda birlikte tanıyalım. Her adımda vurgulanan tuşun ne işe yaradığını göreceksiniz.',
      'Let’s take a quick tour. Each step shows what the highlighted control does.',
    ),
  },
  {
    tab: 'AdminHome',
    target: 'admin.hero',
    title: tx('Günün özeti', 'Today at a glance'),
    body: tx(
      'İncelenecek belgeler, onay bekleyen adaylar ve okunmamış mesajlar burada toplanır.',
      'Documents to review, candidates awaiting approval and unread messages are gathered here.',
    ),
  },
  {
    tab: 'AdminHome',
    target: 'admin.priorities',
    title: tx('Öncelikli işler', 'Priorities'),
    body: tx(
      'Altındaki kartlar bekleyen işleri gösterir. Bir karta dokunun; ilgili liste süzülmüş olarak açılır.',
      'The cards below show what is waiting. Tap one to open the matching list, already filtered.',
    ),
  },
  {
    tab: 'AdminListe',
    target: 'tab:AdminListe',
    title: tx('Başvurular', 'Applications'),
    body: tx(
      'Tüm başvuruları arayın ve süzün. Bir başvuruya dokunarak belgeleri onaylayın ya da düzeltme isteyin, aşamayı ilerletin ve adaya mesaj yazın.',
      'Search and filter every application. Open one to approve documents or ask for fixes, move the stage and message the candidate.',
    ),
  },
  {
    tab: 'AdminOnaylar',
    target: 'tab:AdminOnaylar',
    title: tx('Onaylar', 'Approvals'),
    body: tx(
      'Yeni kayıtlar burada bekler. Etkinlik bağlantısını kontrol edin, onaylayın ve geçici şifre oluşturun. Bekleyen sayısı tuşun üstünde görünür.',
      'New sign-ups wait here. Check the event link, approve and create a temporary password. The waiting count shows on the tab.',
    ),
  },
  {
    tab: 'AdminYonetim',
    target: 'tab:AdminYonetim',
    title: tx('Yönetim', 'Manage'),
    body: tx(
      'Programlar ve belge listeleri, mesajlar, silme talepleri ve işlem kayıtları burada. Bu kılavuzu da buradan tekrar açabilirsiniz.',
      'Programs and document lists, messages, deletion requests and the audit log. You can open this guide again from here.',
    ),
  },
  {
    tab: 'AdminHome',
    target: 'tab:AdminHome',
    title: tx('Hazırsınız', 'You’re all set'),
    body: tx(
      'Ana sayfaya her zaman buradan dönebilirsiniz.',
      'Come back to Home from here at any time.',
    ),
  },
];
