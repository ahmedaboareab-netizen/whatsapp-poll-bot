const { Client, LocalAuth, Poll } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const schedule = require('node-schedule');

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'], executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' }
});

client.on('qr', qr => qrcode.generate(qr, { small: true }));
client.on('ready', () => {
  console.log('جاهز - هيتبعت كل يوم 9 بالليل');
  
});

const GROUP_NAMES = ['حواوشي العزيزية', 'العائلة ❤️'];

const BASE_OPTIONS = [
  'صلاة الضحى',
  'صلاة الفرائض',
  'السنن الرواتب',
  'ورد القرءان',
  'ورد الأذكار',
  'أذكار الصباح والمساء',
  'الدعاء',
  'قيام الليل',
  'الوتر'
];

function getTitleAndFasting() {
  const now = new Date();
  const weekday = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(now);
  const hijriFull = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(now);
  const hijriDay = parseInt(new Intl.DateTimeFormat('en-SA-u-ca-islamic', {
    day: 'numeric'
  }).format(now), 10);
  const dayOfWeek = now.getDay();
  const isFastingDay = dayOfWeek === 1 || dayOfWeek === 4 || [13, 14, 15].includes(hijriDay);
  const title = `مايسر الله لنا يوم ${weekday} ${hijriFull} هـ`;
  return { title, isFastingDay };
}

async function sendDailyPoll() {
  const { title, isFastingDay } = getTitleAndFasting();
  const options = [...BASE_OPTIONS];
  if (isFastingDay) options.push('هل صمت اليوم');
  console.log(title, '| صيام؟', isFastingDay);
  const chats = await client.getChats();
  const groups = chats.filter(c => c.isGroup && GROUP_NAMES.includes(c.name));
  if (groups.length === 0) {
    console.log('مالقيتش الجروبات، الجروبات اللي عندك هي:');
    chats.filter(c => c.isGroup).forEach(c => console.log('-', c.name));
    return;
  }
  for (const group of groups) {
    const poll = new Poll(title, options, { allowMultipleAnswers: true, selectableOptionsCount: options.length });
    await client.sendMessage(group.id._serialized, poll);
    console.log('اتبعت لـ:', group.name);
  }
}

schedule.scheduleJob('0 21 * * *', sendDailyPoll);
client.initialize();