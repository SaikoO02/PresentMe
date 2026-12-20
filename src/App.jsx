import { mentorEnabled, askMentor } from './components/mentor.mjs';
import DocumentLibrary, { loadDocuments } from './components/DocumentLibrary';
import { HistoryItem, ChatReply, Attachment, attachmentStore } from './components/ChatTools';
import ProfileIcon from './components/ProfileIcon';
import ChatExamples from './components/ChatExamples';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HeroVideo from './components/HeroVideo';
import photo2 from '../img/landing-photo-2.png';
import photo3 from '../img/landing-photo-3.png';
import photo4 from '../img/landing-photo-4.png';
import photo5 from '../img/landing-photo-5.png';
import photo6 from '../img/landing-photo-6.png';
import photo7 from '../img/landing-photo-7.png';
import experienceCreate from '../img/experience-create.png';
import reviewDiscussion from '../img/review-discussion.png';
import reviewMentorship from '../img/review-mentorship.png';
import reviewStudio from '../img/review-studio.png';
import eyeIcon from '../img/eye.svg';
import userIcon from '../img/user.svg';
import Search from './components/Search';
import { cards as defaultMapCards } from './data/cards.mjs';
function FolderArt({openExample}){
  const folderArtRef=useRef(null);
  useEffect(()=>{
    const node=folderArtRef.current;
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){
        if(entry.boundingClientRect.top>0)node.classList.add('is-visible');
        observer.disconnect();
      }
    });
    observer.observe(node);
    return ()=>observer.disconnect();
  },[]);
  return <div className="folder-art" ref={folderArtRef}><button type="button" className="folder f1" aria-controls="chat-examples" onClick={()=>openExample(0)}><span>Резюме</span></button><button type="button" className="folder f2" aria-controls="chat-examples" onClick={()=>openExample(1)}><span>Портфолио</span></button><button type="button" className="folder f3" aria-controls="chat-examples" onClick={()=>openExample(2)}><span>Продолжить<br/>работу</span></button></div>;
}
const faqItems = [
  { question: 'Что такое Present.me?', answer: 'Present.me — сервис, который помогает создавать резюме и портфолио, структурировать профессиональный опыт и выделять сильные стороны с помощью ИИ.' },
  { question: 'Как работает искусственный интеллект?', answer: 'ИИ помогает структурировать ваш опыт, находить сильные стороны и адаптировать материалы под карьерные цели.' },
  { question: 'Можно ли создать портфолио без опыта работы?', answer: 'Да. Добавьте учебные, личные или волонтёрские проекты и расскажите, какие задачи вы решили.' },
  { question: 'Можно ли адаптировать резюме под разные вакансии?', answer: 'Да. Соберите отдельную версию резюме для каждой позиции из нужных проектов, навыков и достижений.' },
  { question: 'Нужно ли самостоятельно заполнять блоки?', answer: 'Нет. AI-наставник поможет заполнить разделы и подскажет, какую информацию добавить.' },
];
const experienceItems = [
  {title:'Расскажи AI-наставнику об учебном проекте', image:photo7, alt:'Наставник помогает освоить работу'},
  {title:'Сохрани навыки и достижения в «Моей карте»', image:photo4, alt:'Применение накопленного опыта'},
  {title:'Выбери из карты примеры для резюме или портфолио', image:experienceCreate, alt:'Сбор профессионального опыта'},
];
const nav=['О нас','Возможности','Опыт','Тарифы','Отзывы'];
function Logo(){return <span className="logo">Present<span>.me</span></span>}
function scrollToSignInTop(){
  window.scrollTo({top:0,left:0,behavior:'instant'});
}
function SiteHeader({isAuthenticated=false,profileOnly=false}) {
  const [menuOpen,setMenuOpen] = useState(false);
  const [active,setActive] = useState(null);
  const toggle = useRef(null);
  const header = useRef(null);
  const showProfile = profileOnly || isAuthenticated;

  useLayoutEffect(() => {
    const sections = nav.map((_,i) => document.getElementById('s'+i));
    function update() {
      const marker = header.current.offsetHeight + 36;
      const index = sections.findIndex(section => {
        if (!section) return false;
        const rect = section.getBoundingClientRect();
        return rect.top <= marker && rect.bottom > marker;
      });
      setActive(index);
    }
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return () => {
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
    };
  },[]);

  function dismiss() {
    setMenuOpen(false);
    toggle.current?.focus({preventScroll:true});
  }
  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia('(min-width:901px)');
    const close = () => setMenuOpen(false);
    const onKey = event => { if (event.key === 'Escape') dismiss(); };
    desktop.addEventListener('change',close);
    window.addEventListener('keydown',onKey);
    window.addEventListener('hashchange',close);
    return () => {
      desktop.removeEventListener('change',close);
      window.removeEventListener('keydown',onKey);
      window.removeEventListener('hashchange',close);
    };
  },[menuOpen]);

  function accountClick() {
    setMenuOpen(false);
    if (!showProfile && window.location.hash==='#signin') scrollToSignInTop();
  }
  return <>
    {menuOpen && <div className="header-shade" aria-hidden="true" onClick={dismiss}/>}
    <header ref={header} className="header" data-open={menuOpen}
      onBlur={event=>{
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }}>
      <a href="#top" onClick={()=>setMenuOpen(false)}><Logo/></a>
      <button ref={toggle} className={'menu-toggle'+(menuOpen?' is-open':'')} type="button"
        aria-label={menuOpen?'Закрыть меню':'Открыть меню'} aria-expanded={menuOpen}
        aria-controls="main-nav" onClick={()=>setMenuOpen(open=>!open)}>
        <span/><span/><span/>
      </button>
      <nav id="main-nav" className={menuOpen?'is-open':''} aria-label="Основная навигация">
        {nav.map((label,i)=><a href={'#s'+i} key={label} aria-current={active===i?'location':undefined}
          onClick={()=>setMenuOpen(false)}>{label}</a>)}
        <a className="mobile-menu-action" href={showProfile?'#profile':'#signin'} onClick={accountClick}>
          {showProfile?'Личный кабинет':'Войти'}
        </a>
      </nav>
      {showProfile
        ? <a className="user user-icon header-action" href="#profile" aria-label="Личный кабинет"><img src={userIcon} alt=""/></a>
        : <a className="user header-action" href="#signin" onClick={accountClick}>Войти</a>}
    </header>
  </>
}
function SiteFooter(){
  function toTop(){
    document.querySelector('.header a')?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return <footer className="site-footer">
    <div className="footer-columns">
      <div>
        <b>Навигация</b>
        {nav.map((label,index)=><a key={label} href={'#s'+index}>{label}</a>)}
      </div>
      <div>
        <b>Информация</b>
        <a href="#chat-examples">Примеры диалогов</a>
        <a href="#faq">Частые вопросы</a>
      </div>
      <div className="footer-contact">
        <b>Контакты</b>
        <a href="mailto:hello@present.me">hello@present.me <span aria-hidden="true">↗</span></a>
      </div>
    </div>
    <button type="button" className="footer-up" onClick={toTop} aria-label="Наверх">↑</button>
    <Logo/>
    <div className="footer-bottom">
      <small>© 2026 Present.me</small>
      <small>AI-сервис для создания резюме и портфолио</small>
    </div>
  </footer>
}
function LoginForm({isSignin,initial,onSuccess}) {
  const [showPassword,setShowPassword] = useState(false);
  const recovery = useRef(null);
  return <section className="login-card">
    <h1>{isSignin ? 'С возвращением!' : <>Начни с <Logo/></>}</h1>
    <p className="login-intro">{isSignin
      ? 'Войди в аккаунт, чтобы продолжить работу над своими документами.'
      : initial?.plan ? 'Создай аккаунт для работы на тарифе '+initial.plan+'.' : 'Создай аккаунт, чтобы сохранять резюме и портфолио.'}</p>
    <form onSubmit={event=>{event.preventDefault();onSuccess()}}>
      {!isSignin && <label className="login-field">
        <ProfileIcon name="profile"/>
        <input type="text" aria-label="Имя" placeholder="Как тебя зовут?" autoComplete="name" required/>
      </label>}
      <label className="login-field">
        <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>
        <input type="email" defaultValue={initial?.email} aria-label="Электронная почта" placeholder="Электронная почта" autoComplete="email" required/>
      </label>
      <div className="login-field password-field">
        <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3"/></svg>
        <input type={showPassword?'text':'password'} defaultValue={initial?.password} aria-label="Пароль" placeholder="Пароль"
          autoComplete={isSignin?'current-password':'new-password'} required/>
        <button type="button" aria-label={showPassword?'Скрыть пароль':'Показать пароль'}
          onClick={()=>setShowPassword(value=>!value)}><img src={eyeIcon} alt=""/></button>
      </div>
      {isSignin
        ? <button type="button" className="forgot-password" onClick={()=>recovery.current.showModal()}>Забыли пароль?</button>
        : <label className="terms"><input type="checkbox" required/><span>Я согласен с условиями использования и политикой конфиденциальности</span></label>}
      <button type="submit">{isSignin?'Войти':'Зарегистрироваться'}</button>
    </form>
    <a className="login-switch" href={isSignin?'#login':'#signin'}>
      <span>{isSignin?'Нет аккаунта?':'Уже есть аккаунт?'}</span> {isSignin?'Начать создавать':'Войти'}
    </a>
    {isSignin && <dialog className="recovery-info" ref={recovery} aria-labelledby="recovery-title">
      <h2 id="recovery-title">Восстановление пароля</h2>
      <p>В демоверсии письма для восстановления пароля не отправляются. Чтобы посмотреть личный кабинет, введи тестовую почту и любой вымышленный пароль.</p>
      <button type="button" onClick={()=>recovery.current.close()}>Вернуться ко входу</button>
    </dialog>}
  </section>
}

function LoginView({mode,initial,onSuccess}) {
  useLayoutEffect(()=>{scrollToSignInTop()},[mode]);
  return <main className="login-page">
    <SiteHeader/>
    <section className="login-view">
      <div className="login-paper" aria-hidden="true"/>
      <div className="login-paper login-paper-second" aria-hidden="true"/>
      <LoginForm initial={initial} key={mode} isSignin={mode==='signin'} onSuccess={onSuccess}/>
      <div className="login-folder" aria-hidden="true"><span className="login-folder-tab"/><span className="login-folder-body"/></div>
    </section>
    <SiteFooter/>
  </main>
}
function AccountMenu({active}){const items=[{id:'profile',label:'Информация обо мне',href:'#profile'},{id:'map',label:'Моя карта',href:'#map'},{id:'create',label:'Создать резюме и портфолио',href:'#chat'},{id:'continue',label:'Продолжить работу',href:'#continue'}];return <aside className="profile-sidebar"><nav aria-label="Разделы личного кабинета">{items.map(item=><a key={item.id} className={active===item.id?'selected':''} href={item.href} aria-current={active===item.id?'page':undefined}><ProfileIcon name={item.id}/>{item.label}</a>)}</nav><a className="profile-exit" href="#top">←　Выйти</a></aside>}
function ProfileView(){const photoInput=useRef(null);const [profilePhoto,setProfilePhoto]=useState(()=>localStorage.getItem('present-profile-photo')||'');const [profileValues]=useState(()=>{try{return JSON.parse(localStorage.getItem('present-profile-values')||'{}')}catch{return {}}});
const fields=['name','surname','profession','city','email','phone','links','about'];
const completion=values=>Math.round(100*fields.filter(key=>values[key]?.trim()).length/fields.length);
const [percent,setPercent]=useState(()=>completion(profileValues));
const [notice,setNotice]=useState(null);
const [reading,setReading]=useState(false);
useEffect(()=>{
  if(!notice?.success)return;
  const timer=setTimeout(()=>setNotice(null),3000);
  return ()=>clearTimeout(timer);
},[notice]);
const handlePhoto=event=>{
  const file=event.target.files[0];
  if(!file)return;
  event.target.value='';
  setNotice(null);
  setReading(true);
  const reader=new FileReader();
  reader.onload=()=>setProfilePhoto(String(reader.result));
  reader.onerror=()=>setNotice({text:'Не удалось прочитать фото. Выбери другое изображение.'});
  reader.onloadend=()=>setReading(false);
  reader.readAsDataURL(file);
};
const saveProfile=event=>{
  event.preventDefault();
  const values=Object.fromEntries(new FormData(event.currentTarget));
  try{
    if(profilePhoto)localStorage.setItem('present-profile-photo',profilePhoto);
    localStorage.setItem('present-profile-values',JSON.stringify(values));
    setNotice({success:true,text:'Изменения сохранены'});
  }catch{
    setNotice({text:'Не удалось сохранить профиль. Проверь место в браузере или выбери фото поменьше.'});
  }
};
return <main className="profile-page"><SiteHeader profileOnly/><section className="profile-content"><AccountMenu active="profile"/><div className="profile-main"><h1 className="profile-title"><i>Информация</i><br/><span>обо мне</span></h1><p className="profile-hint">Заполни данные один раз, чтобы использовать их в резюме и портфолио.</p>
<div className="profile-photo">
  <button type="button" className="profile-avatar" aria-label="Выбрать фото профиля" onClick={()=>photoInput.current.click()} disabled={reading} style={profilePhoto?{backgroundImage:`url(${profilePhoto})`}:undefined}><span><ProfileIcon name="camera"/></span></button>
  <input ref={photoInput} hidden type="file" accept="image/*" onChange={handlePhoto}/>
  <div className="profile-completion">
    <label htmlFor="profile-progress">Профиль заполнен <strong>{percent}%</strong></label>
    <progress id="profile-progress" value={percent} max="100"/>
    <small>Нажми на фото, чтобы выбрать изображение.</small>
  </div>
</div>
<form className="profile-form" onSubmit={saveProfile} onChange={event=>{
  setPercent(completion(Object.fromEntries(new FormData(event.currentTarget))));
  setNotice(null);
}}>
  <h2>Основная информация</h2>
  <div className="profile-fields">
    <label>Имя
      <input name="name" autoComplete="given-name" defaultValue={profileValues.name||''} placeholder="Анна"/>
    </label>
    <label>Фамилия
      <input name="surname" autoComplete="family-name" defaultValue={profileValues.surname||''} placeholder="Смирнова"/>
    </label>
    <label>Профессия
      <input name="profession" autoComplete="organization-title" defaultValue={profileValues.profession||''} placeholder="UX/UI-дизайнер"/>
    </label>
    <label>Город
      <input name="city" autoComplete="address-level2" defaultValue={profileValues.city||''} placeholder="Москва"/>
    </label>
  </div>
  <h2>Контакты</h2>
  <div className="profile-fields">
    <label>Электронная почта
      <input name="email" autoComplete="email" type="email" defaultValue={profileValues.email||''} placeholder="name@example.com"/>
    </label>
    <label>Телефон
      <input name="phone" autoComplete="tel" type="tel" defaultValue={profileValues.phone||''} placeholder="+7 900 000-00-00"/>
    </label>
    <label>Ссылки
      <input name="links" defaultValue={profileValues.links||''} placeholder="Портфолио, Behance или GitHub"/>
    </label>
  </div>
  <h2><label htmlFor="profile-about">О себе</label></h2>
  <textarea id="profile-about" name="about" rows="4" placeholder="Расскажи, что умеешь и над какими проектами хочешь работать" defaultValue={profileValues.about||''}/>
  <button type="submit" disabled={reading}>Сохранить изменения</button>
<div role="status" className="profile-notice" data-success={notice?.success}>{notice?.text}</div></form></div></section><SiteFooter/></main>}
function MapView(){return <main className="profile-page map-page"><SiteHeader profileOnly/><section className="profile-content map-content"><AccountMenu active="map"/><section className="map-main"><Search/></section></section><SiteFooter/></main>}
function getResumeDefaults(document){let profile={};try{profile=JSON.parse(localStorage.getItem('present-profile-values')||'{}')}catch{};const defaults={firstName:profile.name||'Анастасия',lastName:profile.surname||'Морозова',role:profile.profession||document.type,city:profile.city||'Москва',phone:profile.phone||'+7 (999) 123-45-67',email:profile.email||'Morozova@example.com',link:profile.links||'behance.net/anastasia-design',about:'Начинающий UX/UI-дизайнер с опытом учебных и личных проектов. Провожу пользовательские исследования, создаю прототипы и разрабатываю адаптивные интерфейсы. Ищу стажировку или Junior-позицию в продуктовой команде.',projects:[{title:'Образовательная платформа | UX/UI-дизайнер, 2026',points:'Провела анализ конкурентов и пользовательские интервью.\nРазработала структуру сайта, сценарии и интерактивный прототип.\nСоздала адаптивные макеты в Figma.'},{title:'Редизайн сайта кофейни | Веб-дизайнер, 2025',points:'Проанализировала проблемы существующего интерфейса.\nРазработала новую визуальную концепцию и UI-kit.\nПодготовила десктопную и мобильную версии сайта.'},{title:'Приложение для планирования задач | UI-дизайнер, 2025',points:'Разработала вайрфреймы и компоненты интерфейса.\nУчаствовала в командной работе и презентации проекта.'}],education:'НИУ ВШЭ | Дизайн',educationDetails:'Бакалавриат · 2024–2028 (обучение продолжается)',tools:'Инструменты: Figma, FigJam, Adobe Photoshop, Illustrator.',ux:'UX: пользовательские интервью, анализ конкурентов, CJM, информационная архитектура, прототипирование.',ui:'UI: адаптивный дизайн, типографика, UI-kit, компоненты, дизайн-системы.',extra:'Дополнительно: командная работа, презентация проектов, коммуникация.',languages:'Русский — родной · Английский — B1'};try{return {...defaults,...JSON.parse(localStorage.getItem(`present-resume-${document.id}`)||'{}')}}catch{return defaults}}
function ResumePreview({document,onClose,startEditing=false,onSaved}){const [saveError,setSaveError]=useState(false);const [resume,setResume]=useState(()=>getDocumentResume(document));const [editing,setEditing]=useState(startEditing);const [saved,setSaved]=useState(false);const profilePhoto=localStorage.getItem('present-profile-photo')||'';const update=(key,value)=>{setResume(current=>({...current,[key]:value}));setSaved(false)};const field=(key,label,multiline=false)=><label className="resume-editor-field">{label}{multiline?<textarea value={resume[key]} onChange={event=>update(key,event.target.value)}/>:<input value={resume[key]} onChange={event=>update(key,event.target.value)}/>}</label>;const saveResume=event=>{event.preventDefault();try{
  localStorage.setItem(`present-resume-${document.id}`,JSON.stringify({...resume,updatedAt:Date.now()}));
  setSaved(true);setSaveError(false);setEditing(false);onSaved();
}catch{setSaveError(true)}};return <div className="resume-overlay" onMouseDown={onClose}><article className="resume-preview" role="dialog" aria-modal="true" aria-label={document.type} onMouseDown={event=>event.stopPropagation()}><div className="resume-toolbar"><button type="button" onClick={()=>setEditing(value=>!value)}>{editing?'Скрыть редактор':'Редактировать'}</button><button type="button" onClick={()=>window.print()}>Скачать PDF</button><button className="resume-close" type="button" aria-label="Закрыть резюме" onClick={onClose}>×</button></div>{editing&&<form className="resume-editor" onSubmit={saveResume}><h2>Редактирование резюме</h2><div className="resume-editor-grid">{field('firstName','Имя')}{field('lastName','Фамилия')}{field('role','Профессия')}{field('city','Город')}{field('phone','Телефон')}{field('email','Электронная почта')}{field('link','Ссылка на портфолио')}</div>{field('about','Обо мне',true)}<h3>Проекты и опыт</h3>{resume.projects.map((project,index)=><div className="resume-project-editor" key={index}><label className="resume-editor-field">Название проекта<input value={project.title} onChange={event=>setResume(current=>({...current,projects:current.projects.map((item,i)=>i===index?{...item,title:event.target.value}:item)}))}/></label><label className="resume-editor-field">Описание проекта<textarea value={project.points} onChange={event=>setResume(current=>({...current,projects:current.projects.map((item,i)=>i===index?{...item,points:event.target.value}:item)}))}/></label></div>)}<button type="button" className="add-project" onClick={()=>update('projects',[...resume.projects,{title:'',points:''}])}>+ Добавить проект</button><h3>Образование и навыки</h3>{field('education','Учебное заведение и направление')}{field('educationDetails','Степень и период')}{field('tools','Инструменты',true)}{field('ux','UX-навыки',true)}{field('ui','UI-навыки',true)}{field('extra','Дополнительные навыки',true)}{field('languages','Языки',true)}{saveError&&<p role="alert">Не удалось сохранить резюме. Проверь место в браузере.</p>}<button className="resume-save" type="submit">{saved?'Сохранено':'Сохранить изменения'}</button></form>}<div className="resume-sheet"><section className="resume-section resume-basics"><h2 id="resume-title">Основная информация</h2><div className="resume-basics-grid"><div className="resume-photo" aria-label="Фото профиля" style={profilePhoto?{backgroundImage:`url(${profilePhoto})`}:undefined}/><div className="resume-fields"><span>{resume.firstName}</span><span>{resume.lastName}</span><span>{resume.role}</span><span>{resume.city}</span></div></div></section><section className="resume-section resume-contacts"><h2>Контакты</h2><div className="resume-contact-grid"><div><span>{resume.phone}</span><span>{resume.email}</span></div><span>{resume.link}</span></div></section><section className="resume-section resume-about"><h2>Обо мне</h2><p>{resume.about}</p></section><section className="resume-section resume-projects"><h2>Проекты и опыт</h2><div className="resume-timeline">{resume.projects.filter(project=>project.title.trim()||project.points.trim()).map((project,index)=><article key={index}><h3>{project.title}</h3><ul>{project.points.split('\n').filter(Boolean).map((point,i)=><li key={i}>{point}</li>)}</ul></article>)}</div></section></div><div className="resume-sheet"><section className="resume-section resume-education"><h2>Образование</h2><h3>{resume.education}</h3><p>{resume.educationDetails}</p></section><section className="resume-section resume-skills"><h2>Навыки</h2><div className="resume-skill-list"><p>{resume.tools}</p><p>{resume.ux}</p><p>{resume.ui}</p><p>{resume.extra}</p></div></section><section className="resume-section resume-languages"><h2>Язык</h2><p>{resume.languages}</p></section></div></article></div>}
const documents=[{id:'ux',type:'UX/UI-дизайнер',text:'Студент-дизайнер. Опыт создания интерфейсов, проведения UX исследований и разработки прототипов в Figma.',updated:'Обновлено 20 октября 2026',tone:'coral'},{id:'graphic',type:'Графический дизайнер',text:'Разрабатываю фирменный стиль, логотипы и визуальные материалы для цифровых и печатных носителей.',updated:'Обновлено 15 октября 2026',tone:'sky'},{id:'web',type:'Веб-дизайнер',text:'Создаю дизайн лендингов и многостраничных сайтов, адаптивные макеты и интерактивные прототипы.',updated:'Обновлено 10 октября 2026',tone:'navy'}];
function ContinueView(){const [openedDocument,setOpenedDocument]=useState(null);useEffect(()=>{if(!openedDocument)return;const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';const closeOnEscape=event=>{if(event.key==='Escape')setOpenedDocument(null)};window.addEventListener('keydown',closeOnEscape);return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',closeOnEscape)}},[openedDocument]);return <main className="profile-page continue-page"><SiteHeader profileOnly/><section className="profile-content continue-content"><AccountMenu active="continue"/><section className="continue-main"><h1 className="profile-title continue-title"><i>Продолжить</i> <span>работу</span></h1><p className="continue-intro">Продолжи работу над<br/>своими документами</p><DocumentLibrary defaults={documents} getResume={getDocumentResume} open={(doc,edit=false)=>setOpenedDocument({doc,edit})}/></section></section><SiteFooter/>{openedDocument&&<ResumePreview document={openedDocument.doc} startEditing={openedDocument.edit} onSaved={()=>setOpenedDocument(current=>({...current,edit:false}))} onClose={()=>setOpenedDocument(null)}/>}</main>}
function App(){const [authRoute,setAuthRoute]=useState(window.location.hash);const [isAuthenticated,setIsAuthenticated]=useState(false);
const examplesRef=useRef(null);
const [plan,setPlan]=useState('');
const registration=useRef(null);
useEffect(()=>{registration.current=null},[authRoute]);
function startRegistration(event){
  event.preventDefault();
  const fields=new FormData(event.currentTarget);
  registration.current={email:fields.get('email'),password:fields.get('password'),plan};
  window.location.hash='#login';
}
const [example,setExample]=useState({active:0,replay:0});
function openExample(active){
  setExample(prev=>({active,replay:prev.replay+1}));
  const section=examplesRef.current;
  section.focus({preventScroll:true});
  section.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
const [activeExperience,setActiveExperience]=useState(0);const [openFaq,setOpenFaq]=useState(null);useLayoutEffect(()=>{
  if(/^#(s[0-4]|chat-examples|faq|start)$/.test(authRoute)){
    document.getElementById(authRoute.slice(1))?.scrollIntoView({block:'start'});
  }
},[authRoute]);
useEffect(()=>{const syncLogin=()=>setAuthRoute(window.location.hash);window.addEventListener('hashchange',syncLogin);return()=>window.removeEventListener('hashchange',syncLogin)},[]);useEffect(()=>{const items=[...document.querySelectorAll('.landing h1,.landing h2,.landing h3,.landing p,.landing .cta,.landing .plan-row li')];const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('text-visible');observer.unobserve(entry.target)}}),{threshold:.15});items.forEach(item=>{item.classList.add('text-reveal');observer.observe(item)});return()=>observer.disconnect()},[]);if(authRoute==='#chat'&&isAuthenticated)return <ChatView/>;if(authRoute==='#chat')return <LoginView mode='signin' onSuccess={()=>{setIsAuthenticated(true);window.location.hash='#chat'}}/>;if(authRoute==='#profile'&&isAuthenticated)return <ProfileView/>;if(authRoute==='#map'&&isAuthenticated)return <MapView/>;if(authRoute==='#map')return <LoginView mode="signin" onSuccess={()=>{setIsAuthenticated(true);window.location.hash='#map'}}/>;if(authRoute==='#continue'&&isAuthenticated)return <ContinueView/>;if(authRoute==='#continue')return <LoginView mode="signin" onSuccess={()=>{setIsAuthenticated(true);window.location.hash='#continue'}}/>;if(authRoute==='#profile')return <LoginView mode="signin" onSuccess={()=>{setIsAuthenticated(true);window.location.hash='#top'}}/>;if(authRoute==='#login'||authRoute==='#signin')return <LoginView initial={authRoute==="#login" ? registration.current : null} mode={authRoute==='#signin'?'signin':'register'} onSuccess={()=>{setIsAuthenticated(true);window.location.hash='#top'}}/>;return <main className="landing" id="top"><section className="hero"><HeroVideo/><SiteHeader isAuthenticated={isAuthenticated}/><div className="hero-brand"><div className="hero-note">AI-сервис<br/>для создания<br/>резюме и портфолио</div><h1><Logo/></h1></div><a className="cta" href="#start">Начать прямо сейчас <span aria-hidden="true">→</span></a>
<a className="hero-scroll" href="#s0" aria-label="Перейти к разделу «О нас»">
  <svg aria-hidden="true" width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 2v17m-6-6 6 6 6-6"/>
  </svg>
</a></section><section className="about" id="s0" aria-labelledby="about-title">
  <div className="about-copy">
    <h2 id="about-title">О нас</h2>
    <p><strong>Present<span>.me</span></strong> — это сервис для создания резюме и портфолио с помощью искусственного интеллекта.</p>
  </div>
  <article className="note note-red"><b>Моя карта</b>Собирай проекты, навыки и достижения в одном пространстве, чтобы ничего не потерять.</article>
  <article className="note note-pale note-left"><b>AI-наставник</b>AI-наставник поможет проанализировать твой опыт и выделить то, что действительно важно.</article>
  <article className="note note-pale note-top"><b>Версии документов</b>Создавай разные версии документов для стажировок, вакансий и новых карьерных направлений.</article>
  <article className="note note-blue"><b>Резюме и портфолио</b>Превращай свой опыт в структурированные и привлекательные резюме и портфолио.</article>
</section><section className="folders" id="s1"><div><h2>Начинай создавать<br/><b>прямо сейчас</b></h2><p>Создавай резюме и портфолио<br/>или возвращайся к незавершённым<br/>документам — всё в одном месте.</p></div><FolderArt openExample={openExample}/></section><section className="experience" id="s2" aria-labelledby="experience-title">
  <div>
    <h2 id="experience-title">Твой опыт</h2>
    <div className="exp-links">
      {experienceItems.map(({title}, index) => (
        <button key={title} type="button" aria-pressed={activeExperience===index}
          aria-controls="experience-preview"
          onPointerEnter={event=>{
            if(event.pointerType==='mouse' && window.matchMedia('(min-width:801px) and (hover:hover)').matches) setActiveExperience(index)
          }}
          onFocus={()=>setActiveExperience(index)} onClick={()=>setActiveExperience(index)}>
          <span aria-hidden="true">0{index+1}</span>
          {title}
          <span aria-hidden="true">↗</span>
        </button>
      ))}
    </div>
  </div>
  <figure id="experience-preview">
    <img key={activeExperience} className="experience-photo" src={experienceItems[activeExperience].image} alt={experienceItems[activeExperience].alt}/>
  </figure>
</section><ChatExamples sectionRef={examplesRef} example={example} setExample={setExample}/><section className="plans" id="s3"><h2>Подписки</h2><div className="plan-row"><article><b>Start</b><h3>Для первых шагов <br/>в карьере</h3><ul><li>30 AI-запросов в месяц</li><li>Создание до 2 резюме</li><li>Базовые шаблоны портфолио</li><li>Редактирование и экспорт документов</li></ul><a className="choose-plan" href="#start" onClick={()=>setPlan('Start')}>Выбрать Start <span aria-hidden="true">↓</span></a></article><article><b>Pro</b><h3>Для активного <br/>поиска работы</h3><ul><li>150 AI-запросов в месяц</li><li>Неограниченное количество резюме</li><li>Все шаблоны портфолио</li><li>Адаптация резюме под вакансии</li><li>Анализ навыков и опыта</li></ul><a className="choose-plan" href="#start" onClick={()=>setPlan('Pro')}>Выбрать Pro <span aria-hidden="true">↓</span></a></article><article><b>Premium</b><h3>Для комплексного <br/>развития карьеры</h3><ul><li>Неограниченные AI-запросы</li><li>Все возможности Pro</li><li>Расширенный анализ сильных сторон</li><li>Приоритетный доступ к новым функциям</li></ul><a className="choose-plan" href="#start" onClick={()=>setPlan('Premium')}>Выбрать Premium <span aria-hidden="true">↓</span></a></article></div><p className="plan-foot">Все тарифы предоставляют доступ к инструментам <br/>Present.me в соответствии с выбранным планом.</p></section><section className="faq" id="faq" aria-labelledby="faq-title">
  <h2 id="faq-title">Часто<br/>задаваемые<br/><b>вопросы</b></h2>
  <div className="faq-list">
    {faqItems.map(({question,answer},index)=>{
      const open=openFaq===index;
      return <article key={question}>
        <button className="faq-question" type="button" aria-expanded={open}
          aria-controls={`faq-answer-${index}`} onClick={()=>setOpenFaq(open?null:index)}>
          {question}<span aria-hidden="true"/>
        </button>
        <div className="faq-answer" id={`faq-answer-${index}`} aria-hidden={!open}>
          <div>{answer}</div>
        </div>
      </article>
    })}
  </div>
  <div className="faq-action"><a href="#start">Начать создавать <span aria-hidden="true">↗</span></a></div>
</section><section className="reviews" id="s4"><h2>Кто нас советует?</h2><div className="review-strip"><article>Present.me помог мне собрать разрозненные проекты и навыки в единую структуру. Теперь проще рассказывать о своём опыте.<span className="review-author"><span className="review-avatar" aria-hidden="true">А</span>Анна</span></article><img src={photo4} alt="Автор отзыва за работой"/><article>Раньше не знала, как правильно представить свои работы. Сервис помог оформить портфолио и выделить главное.<span className="review-author"><span className="review-avatar" aria-hidden="true">О</span>Ольга</span></article><img src={reviewDiscussion} alt="Автор отзыва обсуждает резюме и портфолио"/><article>После обновления резюме стало проще откликаться на вакансии и показывать релевантный опыт.<span className="review-author"><span className="review-avatar" aria-hidden="true">М</span>Мария</span></article><img src={reviewStudio} alt="Коллеги вместе работают над проектом"/><article>Удобно хранить проекты в одном месте и быстро собирать из них портфолио.<span className="review-author"><span className="review-avatar" aria-hidden="true">И</span>Ирина</span></article><img src={reviewMentorship} alt="Наставница помогает ученику с проектом"/></div></section><section className="signup" id="start"><h2>Твой опыт<br/>заслуживает <b>внимания</b></h2><form onSubmit={startRegistration}>
  <div className="signup-front" aria-hidden="true"/>
  <input name="email" autoComplete="email" aria-label="Электронная почта" placeholder="Электронная почта" type="email"/>
  <input name="password" autoComplete="new-password" aria-label="Пароль" placeholder="Пароль" type="password"/>
  <button>Начать создавать</button>
</form><article className="note note-pale">Собери свои навыки, проекты и достижения в резюме и портфолио с помощью AI-наставника</article></section><SiteFooter/></main>}
export default App;

function getDocumentResume(document){const saved=localStorage.getItem(`present-resume-${document.id}`);const base=getResumeDefaults(document);if(saved)return base;const variants={ux:{role:'UX/UI-дизайнер',about:'Начинающий UX/UI-дизайнер с опытом учебных и личных проектов. Провожу пользовательские исследования, создаю прототипы и разрабатываю адаптивные интерфейсы.',projects:[{title:'Образовательная платформа | UX/UI-дизайнер, 2026',points:'Провела анализ конкурентов и пользовательские интервью.\nРазработала структуру сайта, сценарии и интерактивный прототип.\nСоздала адаптивные макеты в Figma.'},{title:'Редизайн сайта кофейни | UX/UI-дизайнер, 2025',points:'Исследовала пользовательский путь и выявила сложности в интерфейсе.\nПереработала навигацию и структуру страниц.\nПроверила прототип на пользователях.'},{title:'Приложение для планирования задач | UX/UI-дизайнер, 2025',points:'Собрала пользовательские сценарии и вайрфреймы.\nСоздала интерактивный прототип и UI-kit.'}]},graphic:{role:'Графический дизайнер',about:'Начинающий графический дизайнер. Создаю визуальные концепции, фирменный стиль и материалы для цифровых и печатных носителей.',projects:[{title:'Фирменный стиль кофейни | Графический дизайнер, 2026',points:'Разработала визуальную концепцию и логотип.\nПодготовила цветовую палитру, типографику и гайдлайн.\nАдаптировала стиль для меню и социальных сетей.'},{title:'Афиша городского фестиваля | Графический дизайнер, 2025',points:'Создала ключевой визуал и серию печатных макетов.\nПодготовила версии для наружной рекламы и соцсетей.'},{title:'Упаковка косметической линейки | Графический дизайнер, 2025',points:'Разработала дизайн упаковки и систему маркировки.\nПодготовила макеты к печати.'}],tools:'Инструменты: Adobe Photoshop, Illustrator, Figma, InDesign.',ux:'Визуальные исследования: анализ аудитории, референсов и конкурентов.',ui:'Дизайн: айдентика, типографика, композиция, подготовка макетов к печати.',extra:'Дополнительно: презентация концепций, командная работа, коммуникация.'},web:{role:'Веб-дизайнер',about:'Начинающий веб-дизайнер. Проектирую понятные адаптивные сайты и интерфейсы от структуры и сценариев до готовых макетов.',projects:[{title:'Сайт образовательной платформы | Веб-дизайнер, 2026',points:'Разработала структуру и пользовательские сценарии.\nСоздала адаптивные макеты страниц и интерактивный прототип.\nПодготовила UI-kit в Figma.'},{title:'Редизайн сайта кофейни | Веб-дизайнер, 2025',points:'Проанализировала существующий сайт и путь пользователя.\nОбновила визуальную концепцию и навигацию.\nПодготовила десктопную и мобильную версии.'},{title:'Лендинг сервиса планирования | Веб-дизайнер, 2025',points:'Спроектировала структуру лендинга и блоки продукта.\nСобрала компоненты и адаптивные состояния.'}],tools:'Инструменты: Figma, FigJam, Adobe Photoshop.',ux:'UX: пользовательские сценарии, интервью, анализ конкурентов, прототипирование.',ui:'UI: адаптивный дизайн, типографика, компоненты, дизайн-системы.',extra:'Дополнительно: презентация проектов, командная работа, коммуникация.'}};return {...base,...(variants[document.id]||{})}}

function makeChatId(){return globalThis.crypto?.randomUUID?.()||`chat-${Date.now()}-${Math.random()}`}
function makeStarterChat(){const suggestion={title:'Исследование пользователей',text:'Проанализировала конкурентов и провела интервью с пользователями для UX/UI-проекта.',comment:'Выявила потребности аудитории и собрала инсайты для проектирования интерфейса.'};return {id:'chat-demo',title:'Резюме для стажировки UX/UI',messages:[{id:'m1',role:'assistant',text:'Привет! Я Present.me и я помогу тебе создать резюме, даже если пока не знаешь, с чего начать.\nМы вместе разберём твой опыт, выберем важное и оформим всё в документ.\n\nЯ буду задавать вопросы, а ты можешь отвечать своими словами — красивые формулировки оставь мне.\n\nДля начала расскажи, для какой работы или стажировки ты хочешь подготовить резюме?'},{id:'m2',role:'user',text:'Хочу найти стажировку UX/UI-дизайнера, но у меня пока нет опыта работы.'},{id:'m3',role:'assistant',text:'Отличный пример! Здесь уже есть опыт исследования и проектирования интерфейсов. А что именно ты изучала во время исследования?'},{id:'m4',role:'user',text:'Анализировала конкурентов и проводила интервью с пользователями.'},{id:'m5',role:'assistant',text:'Супер! Я могу оформить это как проект с навыками исследования. Сохранить его в карту опыта?',cardSuggestion:suggestion}]}}
function loadChats(){try{const stored=JSON.parse(localStorage.getItem('present-ai-chats')||'null');return Array.isArray(stored)&&stored.length?stored:[makeStarterChat()]}catch{return [makeStarterChat()]}}
function ChatView(){
const [mode,setMode]=useState('loading');
useEffect(()=>{
  let active=true;
  mentorEnabled().then(enabled=>{if(active)setMode(enabled?'live':'demo')})
    .catch(()=>{if(active)setMode('offline')});
  return ()=>{active=false};
},[]);
const currentChat=useRef(null);
const [sidebarOpen,setSidebarOpen]=useState(false);const [chats,setChats]=useState(loadChats);const [activeChatId,setActiveChatId]=useState(()=>localStorage.getItem('present-ai-active-chat')||'chat-demo');const [draft,setDraft]=useState('');const [attachment,setAttachment]=useState(null);
const [sending,setSending]=useState(false);
const [error,setError]=useState('');
const composer=useRef(null);
const threadRef=useRef(null);const fileRef=useRef(null);const activeChat=chats.find(chat=>chat.id===activeChatId)||chats[0];useEffect(()=>{try{localStorage.setItem('present-ai-chats',JSON.stringify(chats));localStorage.setItem('present-ai-active-chat',activeChatId)}catch{setError('Не удалось сохранить историю в браузере.')}},[chats,activeChatId]);useEffect(()=>{
  const thread=threadRef.current;
  const scroll=()=>{thread.scrollTop=thread.scrollHeight};
  scroll();
  const observer=new MutationObserver(entries=>{
    if(entries.some(entry=>entry.target.classList?.contains('chat-message')))scroll();
  });
  observer.observe(thread,{childList:true,subtree:true});
  return ()=>observer.disconnect();
},[activeChat.messages]);
function selectChat(id){
  currentChat.current=id;
  setSidebarOpen(false);
  if(activeChat.id!==id){
    setDraft('');
    setAttachment(null);
  }
  setActiveChatId(id);
}
function removeChat(chat){
  const rest=chats.filter(item=>item.id!==chat.id);
  if(rest.length){
    setChats(rest);
    if(chat.id===activeChat.id)selectChat(rest[0].id);
  }else createDialogue(true);
  chat.messages.forEach(message=>{
    if(message.fileId)attachmentStore('delete',message.fileId).catch(()=>setError('Не удалось удалить вложение.'));
  });
}
function updateProfileFromText(text){if(/резюме/i.test(text)&&/(измени|поменяй|исправь|обнови|добавь|замени)/i.test(text))return null;const patch={};const name=text.match(/(?:меня зовут|имя[: ]+)\s*([\p{L}-]+)(?:\s+([\p{L}-]+))?/iu);const email=text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);const phone=text.match(/\+?\d[\d\s()-]{8,}\d/);const city=text.match(/(?:живу в|мой город|город[: ]+)\s*([\p{L}-]+(?:\s+[\p{L}-]+)?)/iu);const profession=text.match(/(?:работаю\s+(?:как\s+)?|моя профессия[: ]+)([\p{L}\/ -]+?)(?:[,.;!?]|$)/iu);if(name){patch.name=name[1];if(name[2])patch.surname=name[2]}if(email)patch.email=email[0];if(phone)patch.phone=phone[0].trim();if(city)patch.city=city[1].trim();if(profession)patch.profession=profession[1].trim();if(Object.keys(patch).length){let current={};try{current=JSON.parse(localStorage.getItem('present-profile-values')||'{}')}catch{};localStorage.setItem('present-profile-values',JSON.stringify({...current,...patch}));for(const id of ['ux','graphic','web']){const key=`present-resume-${id}`;try{const resume=JSON.parse(localStorage.getItem(key)||'null');if(resume){const map={name:'firstName',surname:'lastName',profession:'role',city:'city',phone:'phone',email:'email'};const changed={...resume};Object.keys(patch).forEach(k=>{if(map[k])changed[map[k]]=patch[k]});localStorage.setItem(key,JSON.stringify({...changed,updatedAt:Date.now()}))}}catch{}}return patch}return null}function updateResumeFromText(text){const wantsEdit=/резюме/i.test(text)&&/(измени|поменяй|исправь|обнови|добавь|замени)/i.test(text);if(!wantsEdit)return null;const patterns=[['city',/город(?:\s+в резюме)?\s+на\s+([^,.!?]+)/i],['role',/(?:профессию|должность)\s+на\s+([^,.!?]+)/i],['phone',/(?:телефон|номер)\s+на\s+([^,.!?]+)/i],['email',/(?:почту|email|электронную почту)\s+на\s+([^,.!?]+)/i],['about',/(?:раздел обо мне|описание обо мне)\s+на\s+(.+)/i]];const match=patterns.map(([key,regex])=>[key,text.match(regex)]).find(([,result])=>result);if(!match)return {updated:false};const [key,result]=match;const target=loadDocuments(documents).find(doc=>doc.id==='ux');if(!target)return {missing:true};const id=target.id;const resume=getDocumentResume(target);const updated={...resume,[key]:result[1].trim(),updatedAt:Date.now()};localStorage.setItem(`present-resume-${id}`,JSON.stringify(updated));return {updated:true,key,value:result[1].trim()}}function localAction(text){const profile=updateProfileFromText(text);if(profile)return `Записал данные в профиль: ${Object.entries(profile).map(([key,value])=>`${key}: ${value}`).join(', ')}. Они будут подставляться в документы.`;const edit=updateResumeFromText(text);if(edit?.missing)return 'Исходное UX/UI-резюме удалено. Открой нужный документ в разделе «Продолжить работу».';if(edit?.updated)return `Готово — обновил поле «${edit.key}» в выбранном резюме. Изменение сохранено.`;if(edit)return 'Конечно, помогу отредактировать резюме. Напиши, что именно изменить, например: «измени город в резюме на Казань».';}
function demoReply(text,userCount){if(/резюме/i.test(text)&&/(создай|составь|заполни)/i.test(text))return 'Давай соберём его по шагам. На какую должность или стажировку ты хочешь откликнуться?';if(/портфолио/i.test(text))return 'Помогу собрать портфолио. Какие проекты нужно включить и какую задачу ты решала в каждом?';if(/интервью|конкурент|figma|макет|прототип|проект|разработал|создал|исслед/i.test(text)){if(userCount<3)return 'Что именно ты сделала в этом проекте и какими инструментами пользовалась? Какой результат получила?';const title=/интервью|исслед/i.test(text)?'Исследование пользователей':'Новый проект';return `Понял. Я могу оформить это как карточку «${title}» и добавить комментарий с ключевыми навыками. Сохранить в карту опыта?`; }const questions=['Какую задачу ты решала и для кого?','Какими инструментами пользовалась и что получилось в итоге?','Есть ли результат, цифры или обратная связь, которые стоит добавить?'];return questions[Math.min(userCount-1,questions.length-1)]}async function handleSend(event){
  event.preventDefault();
  const text=draft.trim();
  if(sending||mode==='loading'||(!text&&!attachment))return;
  currentChat.current=activeChat.id;
  const id=makeChatId();
  setError('');
  setSending(true);
  try{
    if(attachment)await attachmentStore('put',id,attachment);
    const now=Date.now();
    const userMessage={id,role:'user',text,sentAt:now,attachment:attachment?.name,fileId:attachment?id:undefined};
    const userCount=activeChat.messages.filter(message=>message.role==='user').length+1;
    let response=text?localAction(text):'Файл прикреплён. Я не могу прочитать его содержимое. Расскажи, что из него добавить в документ.';
    let cardSuggestion=null;
    if(!response && mode==='live'){
      const data=await askMentor(activeChat.messages,text);
      response=data.text;
      cardSuggestion=data.cardSuggestion;
    }else if(!response && mode==='demo'){
      response=demoReply(text,userCount);
      if(response.includes('Сохранить в карту опыта?')){
        cardSuggestion={title:/интервью|исслед/i.test(text)?'Исследование пользователей':'Новый проект',text,comment:'Навыки и результаты: '+text};
      }
    }else if(!response){
      throw Error('Сервер недоступен. Открой диалог заново.');
    }
    const reply={id:makeChatId(),role:'assistant',text:response,sentAt:Date.now()+(mode==='demo'?900:0),cardSuggestion};
    setChats(current=>current.map(chat=>chat.id===activeChat.id?{
      ...chat,title:!chat.renamed&&chat.title==='Новый диалог'&&text?text.slice(0,34):chat.title,
      messages:[...chat.messages,userMessage,reply]
    }:chat));
    if(currentChat.current===activeChat.id){
      setDraft('');
      setAttachment(null);
    }
  }catch(err){
    if(currentChat.current===activeChat.id)setError(err.constructor===Error?err.message:'Не удалось отправить сообщение. Повтори попытку.');
  }finally{setSending(false)}
}
function createDialogue(replace=false){
  const chat={id:makeChatId(),title:'Новый диалог',messages:[{
    id:makeChatId(),role:'assistant',sentAt:Date.now(),
    text:'Привет! Расскажи, над каким резюме или портфолио поработаем. Я помогу уточнить детали и оформить опыт.'
  }]};
  setChats(current=>replace?[chat]:[chat,...current]);
  selectChat(chat.id);
}
function resolveSuggestion(message,save){let note='';if(save){const suggestion=message.cardSuggestion;let existing=[];try{existing=JSON.parse(localStorage.getItem('present-me-map-cards')||'null')||defaultMapCards}catch{existing=defaultMapCards}const card={id:`ai-${Date.now()}`,title:suggestion.title,text:suggestion.text,category:suggestion.category||'project',size:'regular',comment:suggestion.comment};localStorage.setItem('present-me-map-cards',JSON.stringify([card,...existing]));note='Карточка сохранена в «Моей карте». Продолжим?'}else{note='Хорошо, пока не сохраняю. Можем уточнить результат или добавить другие детали.'}setChats(current=>current.map(chat=>chat.id===activeChat.id?{...chat,messages:[...chat.messages.map(item=>item.id===message.id?{...item,resolved:true}:item),{id:makeChatId(),role:'assistant',sentAt:Date.now()+900,text:note}]}:chat))}
const firstRequest=activeChat.messages.find(message=>message.role==='user')?.text;
const chatHeading=!firstRequest?'С чего начнём?':/портфолио/i.test(firstRequest)?'Создавай':'Создавай резюме';
const prompts=['Создай резюме','Помоги собрать портфолио','Хочу описать проект'];
return <main className="profile-page chat-page"><SiteHeader profileOnly/><section className="chat-content">{sidebarOpen&&<button type="button" className="chat-backdrop" aria-label="Закрыть меню чата" tabIndex={-1} onClick={()=>setSidebarOpen(false)}/>}<button type="button" className="chat-sidebar-toggle" aria-expanded={sidebarOpen} aria-controls="chat-sidebar" onClick={()=>setSidebarOpen(open=>!open)}>{sidebarOpen?'Скрыть меню':'Меню чата'}</button><aside id="chat-sidebar" className="chat-sidebar"><a href="#profile" className="chat-account-link">←　Личный кабинет</a><button type="button" className="chat-new-button" onClick={()=>{createDialogue();setSidebarOpen(false)}}>Новый диалог</button><h2>История</h2><div className="chat-history">
  {chats.map(chat=><HistoryItem key={chat.id} chat={chat} active={chat.id===activeChat.id}
    select={()=>selectChat(chat.id)} remove={()=>removeChat(chat)}
    rename={title=>setChats(current=>current.map(item=>item.id===chat.id?{...item,title,renamed:true}:item))}/>)}
</div></aside><section className="chat-main"><div className="chat-thread" ref={threadRef} aria-live="polite"><div className="chat-heading"><h1>{chatHeading}</h1><p>AI-наставник поможет собрать и оформить твой опыт.</p></div>{activeChat.messages.map(message=><ChatReply key={message.id} message={message} resolveSuggestion={resolveSuggestion}/>)}
</div>
{(activeChat.messages.length===1||activeChat.messages.at(-1)?.id==='m5')&&!draft&&!attachment&&
  <div className="chat-prompts">{prompts.map(prompt=>
    <button key={prompt} disabled={sending} type="button" onClick={()=>{setDraft(prompt);composer.current.focus()}}>{prompt}</button>)}
  </div>}
{error&&<div role="alert">{error}</div>}
<div className="mentor-mode" role="status">
  {sending?'Готовлю ответ…':mode==='live'?'DeepSeek · Передаётся текст последних сообщений. Вложения остаются в браузере.':mode==='demo'?'Деморежим · Ответы по шаблонам':mode==='offline'?'Сервер чата недоступен':'Подключаюсь…'}
</div>
<form className="chat-composer" onSubmit={handleSend}>
  {attachment&&<Attachment file={attachment} clear={()=>setAttachment(null)}/>}
  <textarea ref={composer} value={draft} readOnly={sending} onChange={event=>setDraft(event.target.value)}
    onKeyDown={event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.nativeEvent.isComposing){event.preventDefault();event.currentTarget.form.requestSubmit()}}}
    placeholder="Напиши AI-наставнику…" aria-label="Сообщение наставнику" rows="2"/>
  <div className="chat-composer-actions">
    <label className="chat-attach" title="Прикрепить изображение или PDF">＋<input ref={fileRef} type="file" aria-label="Прикрепить изображение или PDF" disabled={sending}
      accept="image/*,.pdf" onChange={event=>{
        const file=event.target.files[0];
        event.target.value='';
        if(!file)return;
        if(!file.type.startsWith('image/')&&file.type!=='application/pdf'){
          setError('Выбери изображение или PDF.');return;
        }
        setError('');setAttachment(file);
      }}/></label>
    <span className="chat-key-hint">Shift + Enter — новая строка</span>
    <button type="submit" disabled={sending||mode==='loading'||(!draft.trim()&&!attachment)} aria-label="Отправить сообщение">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>
    </button>
  </div>
</form></section></section>
</main>}
