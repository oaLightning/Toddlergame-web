export type KitchenMotion='drop'|'stir'|'press'|'roll'|'pour';
export type Vessel='pot'|'pan'|'bowl'|'board'|'juicer'|'glass'|'plate';
export type KitchenStep={
  motion:KitchenMotion;
  text:string;
  item:string;
  label:string;
  vessel:Vessel;
  contents?:string;
  resultColor?:string;
  noodles?:true;
};
export type Recipe={
  id:'pasta'|'chocolate'|'juice';
  name:string;
  icon:string;
  steps:KitchenStep[];
};
export const kitchenRecipes:Recipe[]=[
  {id:'pasta',name:'פסטה ברוטב עגבניות',icon:'🍝',steps:[
    {motion:'drop',text:'גררי את הפסטה לסיר.',item:'🍝',label:'פסטה',vessel:'pot'},
    {motion:'drop',text:'גררי את העגבנייה למחבת.',item:'🍅',label:'עגבנייה',vessel:'pan',resultColor:'#e26354'},
    {motion:'stir',text:'ערבבי את רוטב העגבניות בתנועות עגולות.',item:'🥄',label:'כף ערבוב',vessel:'pan',contents:'#e26354'},
    {motion:'pour',text:'הטי את הקנקן ושפכי את הרוטב על הפסטה.',item:'🫗',label:'קנקן רוטב',vessel:'plate',contents:'#f8ca75',resultColor:'#de5b4a',noodles:true},
  ]},
  {id:'chocolate',name:'כדורי שוקולד',icon:'🍫',steps:[
    {motion:'drop',text:'גררי את הביסקוויט לקערה.',item:'🍪',label:'ביסקוויט',vessel:'bowl'},
    {motion:'press',text:'לחצי כלפי מטה שלוש פעמים כדי לפורר את הביסקוויט.',item:'🍪',label:'ביסקוויט לפירור',vessel:'bowl',contents:'#ddad77'},
    {motion:'drop',text:'הוסיפי את השוקולד לקערה.',item:'🍫',label:'שוקולד',vessel:'bowl',contents:'#ddad77',resultColor:'#8c543f'},
    {motion:'stir',text:'ערבבי את השוקולד והפירורים בתנועות עגולות.',item:'🥄',label:'כף ערבוב',vessel:'bowl',contents:'#8c543f'},
    {motion:'roll',text:'גלגלי את העיסה ימינה ושמאלה עד שנוצר כדור.',item:'🟤',label:'עיסת שוקולד',vessel:'board',contents:'#8c543f'},
    {motion:'drop',text:'גררי את הסוכריות הצבעוניות לקישוט הכדור.',item:'✨',label:'סוכריות לקישוט',vessel:'plate',contents:'#9f6047'},
  ]},
  {id:'juice',name:'מיץ תפוזים',icon:'🍊',steps:[
    {motion:'drop',text:'גררי את התפוז למסחטה.',item:'🍊',label:'תפוז',vessel:'juicer',resultColor:'#ffab45'},
    {motion:'press',text:'לחצי את התפוז כלפי מטה שלוש פעמים כדי לסחוט מיץ.',item:'🍊',label:'תפוז לסחיטה',vessel:'juicer',contents:'#ffab45'},
    {motion:'pour',text:'הטי את הקנקן ומזגי את המיץ לכוס.',item:'🫗',label:'קנקן מיץ',vessel:'glass',contents:'#ffb34c'},
  ]},
];
