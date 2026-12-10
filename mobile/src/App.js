import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import content from './offline.generated.json';
import privateIndex from './private-index.cjs';
import readerState from './reader-state.cjs';
const palette={forest:'#133b30',paper:'#f7f4e9',muted:'#416055',white:'#fffdf7'};
const base='https://muyassar.invalid';
const bookPaths={home:'/index.html',shat:'/usul-al-shatibiyya.html',durra:'/usul-al-durra.html'};
const pathBooks=Object.fromEntries(Object.entries(bookPaths).map(([key,path])=>[path,key]));
const tg=new Set(['imanidlibi','alraasikhatshatiba','alraasiktaldora','alraasikhatfaarsh']);
function telegram(url){
  try{const u=new URL(url);return u.origin==='https://t.me'&&tg.has(u.pathname.toLowerCase().replace(/^\//,''))&&!u.search&&!u.hash;}
  catch{return false;}
}
function Reader() {
  const [page,setPage]=useState('home');
  const [revision,bump]=useState(0);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  const [loading,setLoading]=useState(true);
  const [data,setData]=useState(null);
  const currentHash=useRef('');
  const pendingHash=useRef('');
  const ref=useRef(null);
  const busy=useRef(false);
  const reading=useRef({large:false,last:null});
  const readingFile=useMemo(()=>new File(Paths.document,'muyassar-reader-state.json'),[]);
  const saved=useMemo(()=>new File(Paths.document,'muyassar-private-index.json'),[]);
  useEffect(()=>{
    let alive=true;
    (async()=>{
      try{if(saved.exists&&saved.size<=privateIndex.LIMIT){const value=privateIndex.validate(JSON.parse(await saved.text()),content);if(alive)setData(value);}}
      catch{if(alive)Alert.alert('فهرس الفرش','تعذّر قراءة الفهرس المحفوظ. يمكنك استيراده مرة ثانية.');}
      try{if(readingFile.exists && readingFile.size<=readerState.LIMIT){
        const value=readerState.parseState(await readingFile.text());
        if(alive)reading.current=value;
      }}catch{} // A damaged preference file must not block offline reading.
      if(alive)setReady(true);
    })();
    return()=>{alive=false;};
  },[saved,readingFile]);
  const go=useCallback((next, hash='')=>{
    if(typeof next!=='string'||!Object.hasOwn(bookPaths,next))return;
    const anchor=typeof hash==='string' && /^#[a-zA-Z0-9/_-]{1,120}$/.test(hash)?hash:'';
    if(next===page){
      if(anchor)ref.current?.injectJavaScript(`location.hash=${JSON.stringify(anchor)};true;`);
      return;
    }
    pendingHash.current=anchor;
    setLoading(true);setFailed(false);currentHash.current='';setPage(next);
  },[page]);
  useEffect(()=>{
    if(Platform.OS!=='android')return;
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{
      if(page!=='home'){go('home');return true;}
      if(currentHash.current){ref.current?.injectJavaScript("location.hash=''; true;");return true;}
      return false;
    });
    return()=>sub.remove();
  },[page,go]);
  const uri=base+bookPaths[page];
  const source=useMemo(()=>({
    baseUrl:uri,
    html:(page==='home'?content.home.replace('/*NATIVE_PRIVATE_INDEX*/null',()=>JSON.stringify(data).replaceAll('<','\\u003c')):content[page])
      .replace('/*NATIVE_READER_PROGRESS*/null',()=>JSON.stringify(reading.current.last).replaceAll('<','\\u003c'))
      .replace('<html lang=',reading.current.large?'<html class="reader-large" lang=':'<html lang=')
  }),[page,uri,data,revision,ready]);
  function saveReading(next){
    reading.current=next;
    try{readingFile.write(JSON.stringify(next));}catch{}
  }
  function openTelegram(value){if(telegram(value))Linking.openURL(value).catch(()=>Alert.alert('تليجرام','تعذّر فتح الرابط.'));}
  function onNavigate({url}){
    if(url==='about:blank'||url.startsWith('data:text/html'))return true;
    try{
      const u=new URL(url);
      if(u.origin===base && u.pathname===bookPaths[page])return true;
      if(u.origin===base && pathBooks[u.pathname])go(pathBooks[u.pathname],u.hash);
      else if(telegram(url))openTelegram(url);
    }catch{}
    return false;
  }
  async function importIndex(){
    if(busy.current)return;
    busy.current=true;
    let pickedFile;
    try{
      const result=await DocumentPicker.getDocumentAsync({type:['application/zip','application/x-zip-compressed','application/octet-stream'],copyToCacheDirectory:true});
      if(result.canceled)return;
      const picked=result.assets[0];
      if(!picked?.name?.toLowerCase().endsWith('.zip'))throw Error('اختر ملف ZIP للفهرس النصي.');
      pickedFile=new File(picked.uri);
      if((picked.size||pickedFile.size)>privateIndex.LIMIT)throw Error('الحزمة أكبر من ٢٠ ميغابايت.');
      const value=privateIndex.fromZip(await pickedFile.bytes(),content);
      const raw=JSON.stringify(value);
      if(raw.length*3>privateIndex.LIMIT)throw Error('الفهرس كبير جدًا.');
      await saved.write(raw);
      setData(value);setLoading(true);setFailed(false);bump(x=>x+1);
      Alert.alert('تم الاستيراد','حُفظ فهرس الفرش على هذا الجهاز فقط.');
    }catch(error){Alert.alert('تعذّر الاستيراد',error instanceof Error?error.message:'اختر حزمة فهرس نصية صحيحة.');}
    finally{try{if(pickedFile?.exists&&pickedFile.uri.startsWith(Paths.cache.uri))await pickedFile.delete();}catch{}busy.current=false;}
  }
  function clear(){
    if(busy.current)return;
    Alert.alert('حذف الفهرس الخاص؟','يبقى المحتوى الأساسي في التطبيق، ولا يتغير ملفك الأصلي.',[
      {text:'إلغاء',style:'cancel'},{text:'حذف',style:'destructive',onPress:async()=>{
        try{if(saved.exists)await saved.delete();setData(null);setLoading(true);setFailed(false);bump(x=>x+1);}
        catch{Alert.alert('تعذّر حذف الفهرس');}
      }}
    ]);
  }
  function onMessage({nativeEvent}){
    try{
      if(nativeEvent.data.length>2000)return;
      const {action,value}=JSON.parse(nativeEvent.data);
      if(action==='page')go(value?.key,value?.hash);
      if(action==='font'&&typeof value==='boolean'&&value!==reading.current.large)
        saveReading({...reading.current,large:value});
      if(action==='progress'){
        const last=readerState.cleanPosition(value,page);
        if(last&&(last.hash!==reading.current.last?.hash||last.key!==reading.current.last?.key||last.label!==reading.current.last?.label))
          saveReading({...reading.current,last});
      }
      if(action==='external')openTelegram(value);
      if(action==='location'&&typeof value==='string')currentHash.current=value;
      if(action==='import'&&page==='home')void importIndex();
      if(action==='clear'&&page==='home')clear();
    }catch{}
  }
  return <SafeAreaView style={styles.safe} edges={['top','bottom','left','right']}>
    <StatusBar style="light" />
    {failed
      ? <View style={styles.center} accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" style={styles.error}>تعذّر فتح الصفحة</Text>
          <Text style={styles.help}>جرّب فتحها مرة ثانية أو ارجع إلى القائمة الرئيسية.</Text>
          <Pressable style={styles.retry} accessibilityRole="button" onPress={()=>{setFailed(false);setLoading(true);bump(x=>x+1);}}><Text style={styles.retryText}>إعادة المحاولة</Text></Pressable>
          {page!=='home'&&<Pressable style={styles.returnHome} accessibilityRole="button" onPress={()=>go('home')}><Text style={styles.error}>القائمة الرئيسية</Text></Pressable>}
        </View>
      : ready && <WebView ref={ref} key={page+':'+revision} style={styles.web} source={source}
          originWhitelist={['*']} onShouldStartLoadWithRequest={onNavigate} onMessage={onMessage}
          onError={()=>{setLoading(false);setFailed(true);}}
          onLoadEnd={()=>{
            const next=pendingHash.current;
            pendingHash.current='';
            if(next)ref.current?.injectJavaScript(`location.hash=${JSON.stringify(next)};true;`);
            setLoading(false);
          }} onContentProcessDidTerminate={()=>{setLoading(false);setFailed(true);}}
          javaScriptEnabled domStorageEnabled={false} allowFileAccess={false} mixedContentMode="never"
          setSupportMultipleWindows={false} allowsBackForwardNavigationGestures={false} />}
    {!failed&&loading&&<View pointerEvents="none" style={styles.loading}><ActivityIndicator accessibilityLabel="جارٍ تحميل الصفحة" color={palette.forest} /></View>}
  </SafeAreaView>;
}
export default function App() {return <SafeAreaProvider><Reader /></SafeAreaProvider>;}
const styles=StyleSheet.create({
  safe:{flex:1,backgroundColor:palette.forest},
  web:{flex:1,backgroundColor:palette.paper},
  center:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:palette.paper,gap:12,padding:24},
  error:{color:palette.forest,fontSize:18,fontWeight:'700',textAlign:'center',writingDirection:'rtl'},
  help:{color:palette.muted,fontSize:16,textAlign:'center',writingDirection:'rtl',lineHeight:25,marginBottom:8},
  retry:{paddingHorizontal:22,minHeight:48,justifyContent:'center',backgroundColor:palette.forest,borderRadius:12},
  retryText:{color:palette.white,fontSize:16,fontWeight:'700',textAlign:'center'},
  returnHome:{minHeight:48,justifyContent:'center',paddingHorizontal:14},
  loading:{position:'absolute',alignItems:'center',justifyContent:'center',top:50,bottom:30,left:0,right:0}
});
