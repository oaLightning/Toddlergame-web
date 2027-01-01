import type { Exercise, Lesson } from '../types';
import { englishOrder, hebrewAlphabet } from './alphabet';

export const playLessons: Lesson[] = [
  { id:'play-tic-tac-toe', theme:'play', locale:'he', title:'איקס עיגול', subtitle:'בוחרים דמויות ומשחקים בתורות', cover:'🌟', color:'#f2dfed', pages:[
   { id:'three-in-a-row', kind:'tic-tac-toe', audioId:'play.tic-tac-toe.instructions', instruction:'שלוש דמויות בשורה!', speech:'בחרו דמויות. כל אחת בתורה מניחה דמות במשבצת ריקה. מי שמצליחה למלא שלוש משבצות בקו מנצחת.' },
  ] },
  { id:'play-four-in-a-row', theme:'play', locale:'he', title:'ארבע בשורה', subtitle:'בוחרים דמויות ומפילים אותן לטורים', cover:'🟣', color:'#dfd8f2', pages:[
   { id:'four-in-a-row', kind:'four-in-a-row', audioId:'play.four-in-a-row.instructions', instruction:'ארבע דמויות בשורה!', speech:'בחרו דמויות. בכל תור לחצו על טור כדי להפיל דמות. מי שמחברת ארבע דמויות בקו מנצחת.' },
  ] },
  { id: 'play-freeze', theme: 'play', locale: 'he', title: 'קסם הקרח של אלזה', subtitle: 'מקפיאות בועות ובונות ארמון קרח', cover: '❄️', color: '#d4e7ef', pages: [
    { id: 'freeze-garden', kind: 'freeze', instruction: 'הקפיאי את הבועות ובני ארמון קרח', speech: 'בואי נבנה ארמון קרח עם אלזה! לחצי על הבועות או החליקי עליהן באצבע. כל בועה שתַּקְפִּיאִי תוסיף מגדל לארמון. אין צורך למהר.', audioId: 'play.freeze.instructions' },
  ] },
  { id: 'play-castle-defense', theme: 'play', locale: 'he', title: 'מגינות על הארמון', subtitle: 'מקפיאות את מי שמתקרב. החברים באים לעזור!', cover: '🏰', color: '#dddaf2', pages: [
    { id: 'defend-castle', kind: 'castle-defense', instruction: 'שמרי על ארמון הקרח ועל החברים',
      audioId: 'play.castle-defense.instructions', speech: 'לחצי על מתחילות. געי במי שמתקרב לארמון כדי להקפיא אותו. כשהחברה ליד הארמון מוכנה, לחצי עליה כדי להפעיל את הכוח שלה. בכל גל אפשר להשתמש בכוח פעם אחת.',
    },
  ] },
  { id: 'play-puzzle', theme: 'play', locale: 'he', title: 'פאזל', subtitle: 'דמויות אהובות, 20 עד 60 חלקים', cover: '🧩', color: '#ead6e9', pages: [
    { id: 'picture-puzzle', kind: 'puzzle', instruction: 'בואי נחבר את התמונה', speech: 'בחרי תמונה וכמה חלקים תרצי. גררי כל חלק צבעוני למקום שלו בתמונה. אם הוא לא מתאים, הוא יחזור למגש.', audioId: 'play.puzzle.instructions' },
  ] },
  { id: 'play-keybash', theme: 'play', locale: 'he', title: 'מי בביצה?', subtitle: 'מתאימות ביצים לפי צבע, צורה וציור', cover: '🐣', color: '#d8e9df', pages: [
    { id: 'match-eggs', kind: 'egg-match', audioId: 'play.egg-match.instructions', instruction: 'מצאי את הביצה המתאימה',
      speech: 'הסתכלי על ביצת הדוגמה ומצאי ביצה מתאימה. לפעמים מחפשים צבע, לפעמים צורה, ולפעמים גם את הציור. מי מתחבא בפנים?',
    },
  ] },
  { id: 'play-logic-pattern', theme: 'play', locale: 'he', title: 'מה בא אחר כך?', subtitle: 'מגלות את הדפוס ומשלימות את הרצף', cover: '🔮', color: '#f5dcf0', pages: [
    { id: 'patterns', kind: 'logic', logicMode: 'pattern', instruction: 'השלימי את רצף הכרטיסים' },
  ] },
  { id: 'play-logic-odd', theme: 'play', locale: 'he', title: 'מי יוצא דופן?', subtitle: 'מוצאות את הכרטיס ששונה מהשאר', cover: '🦄', color: '#d6ebdc', pages: [
    { id: 'odd-one-out', kind: 'logic', logicMode: 'odd', instruction: 'מה שונה מהשאר?' },
  ] },
  { id: 'play-logic-matrix', theme: 'play', locale: 'he', title: 'מה חסר במשבצת?', subtitle: 'בודקות את השורה ואת הטור', cover: '🟪', color: '#dddff8', pages: [
    { id: 'missing-tile', kind: 'logic', logicMode: 'matrix', instruction: 'מה מתאים במשבצת הריקה?' },
  ] },
  { id: 'play-logic-transform', theme: 'play', locale: 'he', title: 'מכונת הקסמים', subtitle: 'מגלות מה המכונה משנה בכרטיס', cover: '🪄', color: '#f1def7', pages: [
    { id: 'magic-machine', kind: 'logic', logicMode: 'transform', instruction: 'מה ייצא ממכונת הקסמים?' },
  ] },
  { id: 'play-logic-order', theme: 'play', locale: 'he', title: 'מי יושב איפה?', subtitle: 'מסדרות את החברים לפי הרמזים', cover: '🪑', color: '#f5e6cc', pages: [
    { id: 'seating', kind: 'logic', logicMode: 'order', instruction: 'איך החברים צריכים לשבת?' },
  ] },
];

export const typingLessons: Lesson[] = [
  { id: 'he-typing', theme: 'hebrew', locale: 'he', title: 'האותיות במקלדת', subtitle: 'מוצאות א–ד, ואז מקלידות רצפים', cover: '⌨️', color: '#dfd4ef', pages: [
    { id: 'find-key', kind: 'typing', typingMode: 'find', keyboardLocale: 'he', targets: ['א','ב','ג','ד'], instruction: 'מצאי את האות במקלדת', speech: 'מצאי את האות הגדולה במקלדת ולחצי עליה. אפשר גם לגעת במקלדת שעל המסך.', audioId: 'typing.he.find' },
    { id: 'repeat-keys', kind: 'typing', typingMode: 'repeat', keyboardLocale: 'he', sequences: ['אב','גד','בא','אבא','דג'], instruction: 'הקשיבי לרצף, ואז הקלידי כמוני', speech: 'נסתכל על רצף של אותיות. אחר כך הקלידי אותו לפי הסדר. אפשר לשמוע שוב בכל רגע.', audioId: 'typing.he.repeat' },
  ] },
  { id: 'en-typing', theme: 'english', locale: 'en', title: 'Letters on the keyboard', subtitle: 'מוצאות s, a, t, m ומקלידות יחד', cover: '⌨️', color: '#d8e4ee', pages: [
    { id: 'find-key', kind: 'typing', typingMode: 'find', keyboardLocale: 'en', targets: ['s','a','t','m'], instruction: 'מצאי את האות באנגלית במקלדת', speech: 'Find the big letter on the keyboard. You can also tap the keyboard on the screen.', audioId: 'typing.en.find' },
    { id: 'repeat-keys', kind: 'typing', typingMode: 'repeat', keyboardLocale: 'en', sequences: ['sa','at','am','mat','sat'], instruction: 'הקלידי את האותיות לפי הסדר', speech: 'Watch the letters. Then type the same letters in order. You can play the example again.', audioId: 'typing.en.repeat' },
  ] },
  { id: 'numbers-typing', theme: 'numbers', locale: 'he', title: 'מספרים במקלדת', subtitle: 'מוצאות ספרות וחוזרות על רצפים', cover: '⌨️', color: '#e8dfc9', pages: [
    { id: 'find-key', kind: 'typing', typingMode: 'find', keyboardLocale: 'numbers', targets: ['1','2','3','4','5','6','7','8','9','0'], instruction: 'מצאי את הספרה במקלדת', speech: 'הסתכלי על הספרה הגדולה ולחצי עליה במקלדת. אפשר גם לגעת במספר שעל המסך.', audioId: 'typing.numbers.find' },
    { id: 'repeat-keys', kind: 'typing', typingMode: 'repeat', keyboardLocale: 'numbers', sequences: ['12','23','10','321','2020'], instruction: 'הקלידי את רצף הספרות', speech: 'נראה רצף של ספרות. הקלידי אותן לפי הסדר. זה רצף ספרות, ולא תרגיל חשבון.', audioId: 'typing.numbers.repeat' },
  ] },
];


/** Short freely selectable keyboard chapters follow the letter books, without requiring
 * a toddler to finish an entire alphabet in one sitting. Existing page IDs are retained. */
function keyboardChapters(locale:'he'|'en', groups:string[][]):Exercise[] {
  return groups.flatMap((targets,index)=>{
    const id=`alphabet-${index+1}`;
    const sequences=[targets.slice(0,2).join(''), [...targets].reverse().slice(0,3).join('')];
    return [
      {id:`${id}-find`,kind:'typing',typingMode:'find',keyboardLocale:locale,targets,
       instruction:`מצאי את האותיות: ${targets.join(', ')}`,
       speech:locale==='he'?'נמצא עוד אותיות במקלדת. מסתכלים על אות אחת בכל פעם, ואז לוחצים עליה.':'Find each letter on the keyboard. We will try just a few letters at a time.'},
      {id:`${id}-repeat`,kind:'typing',typingMode:'repeat',keyboardLocale:locale,targets,sequences,
       instruction:`נקליד רצפים קצרים: ${targets.join(', ')}`,
       speech:locale==='he'?'נסתכל על רצף קצר של אותיות, ואחר כך נקליד אותו יחד לפי הסדר.':'Watch a short sequence of letters, then type the same letters in order.'},
    ] as Exercise[];
  });
}
const groupsOfFour=(letters:string[])=>Array.from({length:Math.ceil(letters.length/4)},(_,i)=>letters.slice(i*4,i*4+4));
const hebrewTyping=typingLessons.find(book=>book.id==='he-typing')!;
hebrewTyping.subtitle='אותיות האלבית ואותיות סופיות, בקבוצות קטנות';
hebrewTyping.pages.push(...keyboardChapters('he',[...groupsOfFour(hebrewAlphabet.slice(4).map(([letter])=>letter)),['ך','ם','ן','ף','ץ']]));
const englishTyping=typingLessons.find(book=>book.id==='en-typing')!;
englishTyping.subtitle='כל האותיות באנגלית, בקבוצות קטנות';
englishTyping.pages.push(...keyboardChapters('en',groupsOfFour(englishOrder.slice(4))));
