'use client';

import { Children, createContext, isValidElement, useContext, useEffect, useId, useInsertionEffect, useRef } from 'react';
import { ThemeContext, createAppTheme, useTheme, breakpoints } from '../../theme/theme';
import { CloseRoundedIcon } from './icons';
export { alpha, useTheme, useMediaQuery } from '../../theme/theme';

const cx = (...list) => list.filter(Boolean).join(' ');
const spacing = {m:['margin'],mt:['marginTop'],mb:['marginBottom'],ml:['marginLeft'],mr:['marginRight'],mx:['marginLeft','marginRight'],my:['marginTop','marginBottom'],p:['padding'],pt:['paddingTop'],pb:['paddingBottom'],pl:['paddingLeft'],pr:['paddingRight'],px:['paddingLeft','paddingRight'],py:['paddingTop','paddingBottom']};
const unitless = new Set(['opacity','zIndex','fontWeight','lineHeight','flex','flexGrow','flexShrink','order','gridColumn','gridRow','aspectRatio','zoom']);
const gapKeys = new Set(['gap','rowGap','columnGap']);
const aliases = {bgcolor:'backgroundColor',typography:'font',boxShadow:'boxShadow'};
const replacements={'.MuiDrawer-paper':'.water-drawer-panel','.MuiOutlinedInput-root':'.water-field-control','.MuiCardContent-root':'.water-card-content','.MuiTypography-root':'.water-type','.Mui-selected':'[aria-current=page]'};
const lookup = (theme, value) => {
  if (typeof value !== 'string') return value;
  if (value==='divider') return theme.palette.divider;
  return value.split('.').reduce((acc,key)=>acc?.[key],theme.palette) || value;
};
const kebab = key => key.startsWith('--')?key:key.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase());
function decl(key,value,theme){
  const keys=spacing[key]||[aliases[key]||key];
  return keys.map(k=>{
    let v=value;
    if (typeof v==='number'){
      if(k==='boxShadow') v=theme.shadows[v]||theme.shadows[1];
      else if(spacing[key]||gapKeys.has(k)) v=v*8+'px';
      else if(k==='borderRadius') v=v*theme.shape.borderRadius+'px';
      else if(k.startsWith('border')&&!k.endsWith('Width')) v=v===0?'0':v+'px solid';
      else if(['width','height','minWidth','maxWidth','minHeight','maxHeight'].includes(k)&&v>0&&v<=1) v=v*100+'%';
      else if(!unitless.has(k)&&!k.startsWith('--')) v=v+'px';
    } else if(/color/i.test(k)||k==='background') v=lookup(theme,v);
    return kebab(k)+':'+v+';';
  }).join('');
}
function rules(item,selector,theme){
  if(typeof item==='function') return rules(item(theme),selector,theme);
  if(Array.isArray(item)) return item.map(v=>rules(v,selector,theme)).join('');
  if(!item||typeof item!=='object')return '';
  let base='', extra='';
  for(const [k,raw] of Object.entries(item)){
    const v=typeof raw==='function'?raw(theme):raw;
    if(v==null||v===false)continue;
    if(k.startsWith('@')) extra+=k+'{'+rules(v,selector,theme)+'}';
    else if(k.startsWith('&')||k.startsWith('.')||k.startsWith(':')){
      let nested=k;for(const [from,to] of Object.entries(replacements)) nested=nested.replaceAll(from,to);
      if(k==='& .MuiDrawer-paper') nested='& > .water-drawer-panel';
      const sel=nested.includes('&')?nested.replaceAll('&',selector):selector+' '+nested;
      extra+=rules(v,sel,theme);
    }else if(typeof v==='object'){
      for (const [bp,min] of Object.entries(breakpoints)) if(v[bp]!=null){
        const css=selector+'{'+decl(k,v[bp],theme)+'}';
        if(min===0) extra+=css; else extra+='@media(min-width:'+min+'px){'+css+'}';
      }
    }else base+=decl(k,v,theme);
  }
  return (base?selector+'{'+base+'}':'')+extra;
}
const injectedBySheet=new WeakMap();
const fallbackTheme=createAppTheme();
function useSx(sx){
  const suppliedTheme=useTheme();
  const theme=suppliedTheme?.palette ? suppliedTheme : fallbackTheme;
  const source=rules(sx,'.water-sx-token',theme);
  let h=5381;
  for(let i=0;i<source.length;i++)h=((h*33)^source.charCodeAt(i))>>>0;
  const id='water-sx-'+h.toString(36);
  useInsertionEffect(()=>{
    if(!source)return;
    let sheet=document.getElementById('water-dynamic-styles');
    if(!sheet){sheet=document.createElement('style');sheet.id='water-dynamic-styles';document.head.append(sheet);}
    let injected=injectedBySheet.get(sheet);
    if(!injected){injected=new Set();injectedBySheet.set(sheet,injected);}
    if(injected.has(id))return;
    sheet.append(document.createTextNode(source.replaceAll('water-sx-token',id)));
    injected.add(id);
  },[id,source]);
  return source?id:'';
}
function Element({component:Tag='div',sx,className,children,color,variant,gutterBottom,noWrap,align,alignItems,justifyContent,flexWrap,...props}){
  const overrides=[];
  if(typeof color==='string'&&color.trim())overrides.push({color});
  if(typeof align==='string'&&align.trim())overrides.push({textAlign:align});
  if(alignItems!=null||justifyContent!=null||flexWrap!=null)overrides.push({alignItems,justifyContent,flexWrap});
  if(sx!=null)overrides.push(sx);
  const styles=useSx(overrides);
  return <Tag className={cx(className,styles,gutterBottom&&'mb-2',noWrap&&'truncate')} {...props}>{children}</Tag>;
}
export function ThemeProvider({theme,children}){
  const p=theme.palette;
  return <ThemeContext.Provider value={theme}><div data-mode={p.mode} className="water-shell" style={{'--water-bg':p.background.default,'--water-paper':p.background.paper,'--water-text':p.text.primary,'--water-muted':p.text.secondary,'--water-border':p.divider,'--water-hover':p.action.hover,'--water-primary':p.primary.main}}>{children}</div></ThemeContext.Provider>;
}
export const CssBaseline=()=>null;
export const Box=Element;
export function Stack({spacing:space=0,direction='column',sx,alignItems,justifyContent,flexWrap,divider,useFlexGap:_useFlexGap,...props}){
  const children=divider?Children.toArray(props.children).flatMap((c,i)=>i?[<span key={'divider'+i}>{divider}</span>,c]:[c]):props.children;
  return <Element {...props} sx={[{display:'flex',flexDirection:direction,gap:space,alignItems,justifyContent,flexWrap},sx]}>{children}</Element>;
}
function responsiveSize(size,fn){
  if(size==null)return undefined;
  if(typeof size==='object')return Object.fromEntries(Object.entries(size).map(([bp,value])=>[bp,fn(value)]));
  return fn(size);
}
export function Grid({container=false,columns=12,size,spacing:space=0,rowSpacing,columnSpacing,sx,...props}){
  const layout=container?{display:'grid',gridTemplateColumns:responsiveSize(columns,v=>'repeat('+v+', minmax(0, 1fr))'),gap:space,rowGap:rowSpacing,columnGap:columnSpacing}:{minWidth:0,gridColumn:responsiveSize(size??12,v=>v==='grow'?'auto':v==='auto'?'auto':'span '+v)};
  return <Element {...props} sx={[layout,sx]}/>;
}
export function Typography({variant='body1',component,sx,children,...props}){
  const headings={h1:'text-4xl font-bold',h2:'text-3xl font-bold',h3:'text-3xl font-bold',h4:'text-2xl md:text-3xl font-bold tracking-tight',h5:'text-xl font-bold',h6:'text-lg font-bold',subtitle1:'text-base font-semibold',subtitle2:'text-sm font-semibold',body2:'text-sm leading-relaxed',caption:'text-xs leading-relaxed',overline:'text-xs font-semibold uppercase tracking-widest'};
  const Tag=component||(/^h[1-6]$/.test(variant)?variant:variant==='caption'?'span':'p');
  return <Element {...props} component={Tag} sx={sx} className={cx('water-type',headings[variant],props.className)}>{children}</Element>;
}
export function Paper({variant,elevation,sx,...props}){return <Element {...props} sx={sx} className={cx('water-panel',variant==='outlined'&&'border',props.className)} />;}
export function Card(props){return <Paper {...props} className={cx('water-card overflow-hidden',props.className)}/>;}
export function CardContent(props){return <Element {...props} className={cx('water-card-content p-4 md:p-5',props.className)}/>;}
export function Button({variant='text',color='primary',size='medium',startIcon,endIcon,fullWidth,type='button',children,sx,component='button',...props}){
  const accent=lookup(useTheme(),color+'.main');
  return <Element {...props} component={component} type={component==='button'?type:undefined} sx={sx} style={{'--button-tone':accent?.includes('.')?'var(--water-primary)':accent,...props.style}} className={cx('water-button',variant==='contained'?'water-button-fill':variant==='outlined'?'water-button-outline':'water-button-text',size==='small'?'water-button-compact px-2.5 py-1.5 text-xs':'px-3.5 py-2 text-sm',fullWidth&&'w-full',props.className)}>{startIcon}{children}{endIcon}</Element>;
}
export function IconButton({size='medium',children,sx,color='inherit',edge,...props}){
  const tone=lookup(useTheme(),color+'.main');
  return <Element {...props} component="button" type="button" sx={sx} style={{...props.style,color:tone?.includes('.')?undefined:tone}} className={cx('water-icon-button',size==='small'?'size-8':'size-10',props.className)}>{children}</Element>;
}
export function Chip({label,variant,color='default',size='medium',icon,onDelete,onClick,sx,...props}){
  const tone=lookup(useTheme(),color+'.main');
  return <Element {...props} component={onClick?'button':'span'} type={onClick?'button':undefined} onClick={onClick} sx={sx} style={{'--chip-tone':tone?.includes('.')?'var(--water-muted)':tone,...props.style}} className={cx('water-chip',variant==='outlined'&&'border',size==='small'?'px-2 py-0.5 text-xs':'px-2.5 py-1 text-sm',props.className)}>{icon}{label}{onDelete&&<span role="button" tabIndex={0} onClick={onDelete}>×</span>}</Element>;
}
export function Avatar({children,src,alt,sx,variant,...props}){return <Element {...props} sx={sx} className={cx('water-avatar',variant==='rounded'?'rounded-xl':'rounded-full',props.className)}>{src?<img src={src} alt={alt||''}/>:children}</Element>;}
export function Badge({badgeContent,color='error',children,...props}){return <Element {...props} className={cx('relative inline-flex',props.className)}>{children}{!!badgeContent&&<span className="water-badge">{badgeContent}</span>}</Element>;}
export function Divider({orientation='horizontal',flexItem,...props}){return <Element {...props} component="hr" className={cx('water-divider',orientation==='vertical'&&'self-stretch border-l border-t-0',props.className)}/>;}
export function Breadcrumbs({separator='/',children,...props}){return <Element {...props} component="nav" aria-label="Breadcrumb" className={cx('flex items-center gap-1.5',props.className)}>{Children.toArray(children).map((child,i)=><span key={child.key||i} className="inline-flex items-center gap-1.5">{i>0&&<span aria-hidden="true">{separator}</span>}{child}</span>)}</Element>;}
export function Tooltip({title,children}){return <span title={typeof title==='string'?title:undefined} className="inline-flex" aria-label={typeof title==='string'?title:undefined}>{children}</span>;}
export function Alert({severity='info',children,...props}){return <Element {...props} role={severity==='error'?'alert':'status'} className={cx('rounded-xl border px-3 py-2 text-sm',severity==='error'?'border-red-300 bg-red-50 text-red-900':severity==='success'?'border-emerald-300 bg-emerald-50 text-emerald-900':'border-sky-300 bg-sky-50 text-sky-900',props.className)}>{children}</Element>;}
export function InputAdornment({children}){return <span className="inline-flex shrink-0 items-center text-[var(--water-muted)]">{children}</span>;}
export function TextField({label,select=false,multiline=false,minRows,rows,size='medium',fullWidth=false,variant,error,helperText,InputLabelProps,inputProps,InputProps,slotProps,sx,children,id,placeholder,...props}){
  const fallback=useId();
  const controlId=id||fallback;
  const controlSx=useSx(sx);
  const native={...inputProps,...slotProps?.htmlInput,...props,id:controlId,placeholder, 'aria-label':props['aria-label']??slotProps?.htmlInput?.['aria-label']??inputProps?.['aria-label']??(!label?placeholder:undefined),'aria-invalid':error||undefined,'aria-describedby':helperText?controlId+'-help':undefined,className:'water-native-input'};
  if(select){delete native.type;delete native.placeholder;}
  if(multiline){delete native.type;}
  return <label htmlFor={controlId} className={cx('water-field',fullWidth&&'w-full',controlSx)}>
    {label&&<span className="water-field-label">{label}{props.required&&' *'}</span>}
    <span className={cx('water-field-control',size==='small'&&'water-field-small',error&&'water-field-error')}>
      {InputProps?.startAdornment||slotProps?.input?.startAdornment}
      {select?<select {...native}>{Children.map(children,child=>isValidElement(child)&&child.type===MenuItem?<option value={child.props.value} disabled={child.props.disabled}>{child.props.children}</option>:child)}</select>:multiline?<textarea {...native} rows={rows||minRows||3}/>:<input {...native}/>}
      {InputProps?.endAdornment||slotProps?.input?.endAdornment}
    </span>
    {helperText&&<span id={controlId+'-help'} className={cx('water-field-helper text-xs',error?'text-red-600':'text-[var(--water-muted)]')}>{helperText}</span>}
  </label>;
}
export function MenuItem({value,selected,dense,children,...props}){return <Element {...props} component="button" type="button" role="menuitem" aria-current={selected?'true':undefined} className={cx('water-menu-item',dense&&'py-1',props.className)}>{children}</Element>;}
export function Menu({anchorEl,open,onClose,PaperProps,MenuListProps,anchorOrigin,transformOrigin,disableAutoFocus,disableEnforceFocus,children}){
  const panelRef=useRef(null);
  const css=useSx(PaperProps?.sx);
  useEffect(()=>{
    if(!open)return;
    const handler=(e)=>{if(e.key==='Escape'||(e.type==='pointerdown'&&!panelRef.current?.contains(e.target)&&!anchorEl?.contains(e.target)))onClose?.(e);};
    document.addEventListener('keydown',handler);document.addEventListener('pointerdown',handler);
    return()=>{document.removeEventListener('keydown',handler);document.removeEventListener('pointerdown',handler);};
  },[open,onClose,anchorEl]);
  if(!open||!anchorEl)return null;
  const r=anchorEl.getBoundingClientRect(), left=transformOrigin?.horizontal==='left'?Math.max(12,r.left):undefined;
  return <div ref={panelRef} role="menu" aria-label={MenuListProps?.['aria-label']||'Actions'} className={cx('water-menu',css)} style={{top:r.bottom+6,left,right:left===undefined?Math.max(12,window.innerWidth-r.right):undefined}}>{children}</div>;
}
const DialogHeading=createContext(undefined);
export function Dialog({open,onClose,fullWidth,maxWidth='sm',children,sx,PaperProps,...props}){
  const ref=useRef(null);
  const titleId=useId();
  const cls=useSx([PaperProps?.sx,sx]);
  useEffect(()=>{
    const element=ref.current;
    if(open&&element&&!element.open)element.showModal();
    else if(!open&&element?.open)element.close();
  },[open]);
  const width={xs:'min(420px, calc(100vw - 24px))',sm:'min(600px, calc(100vw - 24px))',md:'min(900px, calc(100vw - 24px))',lg:'min(1120px, calc(100vw - 24px))'}[maxWidth];
  return (
    <dialog {...props} aria-label={props['aria-label']} aria-labelledby={props['aria-labelledby']??(props['aria-label']?undefined:titleId)}
      ref={ref} className={cx('water-dialog',cls,props.className)} style={{width:fullWidth?width:undefined,maxWidth:width,...props.style}}
      onCancel={(event)=>{event.preventDefault();onClose?.(event);}}
      onClick={(event)=>{if(event.target===event.currentTarget)onClose?.(event);}}>
      <div className="water-dialog-body">
        <DialogHeading.Provider value={titleId}>{open?children:null}</DialogHeading.Provider>
        {open&&onClose&&<button type="button" className="water-dialog-close" aria-label="Close dialog" onClick={onClose}><CloseRoundedIcon fontSize="small" /></button>}
      </div>
    </dialog>
  );
}
export function DialogTitle(props){
  const titleId=useContext(DialogHeading);
  return <Element {...props} id={titleId??props.id} component="h2" className={cx('water-dialog-title px-5 pt-5 text-xl font-bold',props.className)}/>;
}
export function DialogContent({dividers,...props}){return <Element {...props} className={cx('water-dialog-content overflow-y-auto px-5 py-4',dividers&&'border-y border-[var(--water-border)]',props.className)}/>;}
export function DialogActions(props){return <Element {...props} className={cx('water-dialog-actions flex flex-wrap justify-end gap-2 px-5 pb-5',props.className)}/>;}
export function Drawer({variant,open,onClose,anchor,ModalProps,children,sx}){
  const cls=useSx(sx);
  if(!open)return null;
  return <div className={cx('water-drawer',variant==='temporary'?'water-drawer-temp':'water-drawer-perm',cls)}>
    {variant==='temporary'&&<button type="button" aria-label="Close navigation" onClick={onClose} className="water-drawer-backdrop"/>}
    <aside className="water-drawer-panel">{children}</aside>
  </div>;
}
export function List({disablePadding,dense,children,...props}){return <Element {...props} className={cx(disablePadding?'':'py-1',props.className)}>{children}</Element>;}
export function ListItemButton({selected,children,...props}){return <Element {...props} className={cx('water-list-button',selected&&'bg-[var(--water-hover)]',props.className)}>{children}</Element>;}
export function ListItemIcon(props){return <Element {...props} component="span" className={cx('inline-flex shrink-0 items-center',props.className)}/>;}
export function ListItemText({primary,secondary,primaryTypographyProps,secondaryTypographyProps,...props}){return <Element {...props} className={cx('min-w-0 flex-1',props.className)}><Typography {...primaryTypographyProps}>{primary}</Typography>{secondary&&<Typography variant="caption" color="text.secondary" {...secondaryTypographyProps}>{secondary}</Typography>}</Element>;}
export function AppBar({position='sticky',elevation,children,...props}){return <Element {...props} component="header" className={cx('water-topbar',position==='sticky'&&'sticky top-0',props.className)}>{children}</Element>;}
export function Toolbar(props){return <Element {...props} className={cx('flex min-h-16 items-center px-4',props.className)}/>;}
export function Switch({checked,onChange,size,color,...props}){return <input {...props} type="checkbox" role="switch" checked={checked} onChange={onChange} className="water-switch"/>;}
const Selection=createContext({});
export function Tabs({value,onChange,children,variant,scrollButtons,allowScrollButtonsMobile,sx,...props}){return <Selection.Provider value={{value,onChange}}><Element {...props} sx={sx} role="tablist" className={cx('flex gap-1 overflow-x-auto border-b border-[var(--water-border)]',props.className)}>{Children.map(children,(child,i)=>isValidElement(child)?<Tab {...child.props} value={child.props.value??i}/>:child)}</Element></Selection.Provider>;}
export function Tab({label,value,disabled}){const state=useContext(Selection);const on=state.value===value;return <button type="button" role="tab" aria-selected={on} disabled={disabled} onClick={e=>state.onChange?.(e,value)} className={cx('whitespace-nowrap px-3 py-3 text-sm font-semibold',on&&'border-b-2 border-sky-600 text-[var(--water-primary)]')}>{label}</button>;}
export function ToggleButtonGroup({value,onChange,exclusive,children,size,color,fullWidth,...props}){return <Selection.Provider value={{value,onChange,exclusive}}><Element {...props} className={cx('inline-flex flex-wrap gap-1',props.className)}>{children}</Element></Selection.Provider>;}
export function ToggleButton({value,children,...props}){const state=useContext(Selection);const on=state.value===value;return <Button {...props} size="small" variant={on?'contained':'outlined'} aria-pressed={on} onClick={e=>state.onChange?.(e,on&&state.exclusive?null:value)}>{children}</Button>;}
const HeadingContext=createContext(false);
export function Table({size,stickyHeader,...props}){return <Element {...props} component="table" className={cx('water-table',size==='small'&&'water-table-small',props.className)}/>;}
export function TableHead(props){return <HeadingContext.Provider value={true}><Element {...props} component="thead"/></HeadingContext.Provider>;}
export function TableBody(props){return <Element {...props} component="tbody"/>;}
export function TableRow({hover,selected,...props}){return <Element {...props} component="tr" className={cx(hover&&'hover:bg-[var(--water-hover)]',selected&&'bg-[var(--water-hover)]',props.className)}/>;}
export function TableCell({align,...props}){const head=useContext(HeadingContext);return <Element {...props} align={align} component={head?'th':'td'} scope={head?'col':undefined}/>;}
export function TablePagination({component,sx,count,page,rowsPerPage,onPageChange,onRowsPerPageChange,rowsPerPageOptions=[10,25,50]}){
  const first=count?Math.min(count,page*rowsPerPage+1):0,last=Math.min(count,(page+1)*rowsPerPage);
  return <Element sx={sx} className="flex flex-wrap items-center justify-end gap-3 px-4 py-2 text-sm">
    <label className="flex items-center gap-2">Rows per page <select className="water-select-mini" value={rowsPerPage} onChange={onRowsPerPageChange}>{rowsPerPageOptions.map(row=>{const v=typeof row==='object'?row.value:row;return <option key={v} value={v}>{typeof row==='object'?row.label:row}</option>;})}</select></label>
    <span>{first}–{last} of {count}</span>
    <IconButton size="small" aria-label="Previous page" disabled={page<=0} onClick={e=>onPageChange(e,page-1)}>‹</IconButton>
    <IconButton size="small" aria-label="Next page" disabled={last>=count} onClick={e=>onPageChange(e,page+1)}>›</IconButton>
  </Element>;
}

