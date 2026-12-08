import React, { useMemo, useState } from "react";
import {
  SafeAreaView, ScrollView, View, Text, Pressable, TextInput,
  StyleSheet, Alert, StatusBar
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { categories, dishes, formatPrice, Dish } from "./src/data";
import { theme } from "./src/theme";

type Tab = "home" | "menu" | "cart" | "orders" | "account";

const money = (n: number) => formatPrice(n);

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [category, setCategory] = useState("الكل");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [delivery, setDelivery] = useState<"توصيل" | "استلام">("توصيل");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingName, setBookingName] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingGuests, setBookingGuests] = useState("");
  const [bookingNote, setBookingNote] = useState("");
  const [adminLogin, setAdminLogin] = useState(false);
  const [adminView, setAdminView] = useState(false);
  const [staffCode, setStaffCode] = useState("");

  const cartItems = useMemo(() => dishes.filter(d => (cart[d.id] || 0) > 0), [cart]);
  const total = cartItems.reduce((sum, d) => sum + d.price * cart[d.id], 0);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const visibleDishes = dishes.filter(d =>
    d.available &&
    (category === "الكل" || d.category === category) &&
    (d.name.includes(search.trim()) || d.description.includes(search.trim()))
  );

  const add = (dish: Dish) => setCart(old => ({ ...old, [dish.id]: (old[dish.id] || 0) + 1 }));
  const changeQty = (id: string, delta: number) => setCart(old => {
    const next = { ...old, [id]: Math.max(0, (old[id] || 0) + delta) };
    if (!next[id]) delete next[id];
    return next;
  });

  const placeOrder = () => {
    if (!count) return Alert.alert("السلة فارغة", "أضف بعض الأطباق أولاً.");
    Alert.alert("طلب تجريبي", "تم تسجيل الطلب محلياً للعرض فقط. لم يتم إرساله إلى المطعم.");
    setOrderPlaced(true);
    setCart({});
    setTab("orders");
  };

  const submitBooking = () => {
    if (!bookingName.trim() || !bookingDate.trim() || !bookingGuests.trim()) {
      return Alert.alert("بيانات ناقصة", "أدخل الاسم والتاريخ وعدد الضيوف.");
    }
    Alert.alert("طلب حجز تجريبي", "تم إعداد طلب الحجز للعرض فقط. لم يتم إرساله للمطعم.");
    setBookingOpen(false);
    setBookingName(""); setBookingDate(""); setBookingGuests(""); setBookingNote("");
  };

  const header = (title: string, subtitle?: string) => (
    <View style={s.header}>
      <Text style={s.brand}>القوازي</Text>
      <Text style={s.headerTitle}>{title}</Text>
      {!!subtitle && <Text style={s.headerSub}>{subtitle}</Text>}
    </View>
  );

  const pill = (label: string, active: boolean, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} style={[s.pill, active && s.pillActive]}>
      <Text style={[s.pillText, active && s.pillTextActive]}>{label}</Text>
    </Pressable>
  );

  const dishCard = (dish: Dish) => (
    <View key={dish.id} style={s.dishCard}>
      <View style={s.foodPlaceholder}><Text style={s.foodEmoji}>🍽️</Text><Text style={s.sampleTag}>صورة تجريبية</Text></View>
      <View style={s.dishInfo}>
        <View style={s.dishTitleRow}>
          <Text style={s.dishName}>{dish.name}</Text>
          <Text style={s.price}>{money(dish.price)}</Text>
        </View>
        <Text style={s.description}>{dish.description}</Text>
        <Pressable style={s.addButton} onPress={() => add(dish)}>
          <Text style={s.addButtonText}>＋ أضف إلى السلة</Text>
        </Pressable>
      </View>
    </View>
  );

  const home = () => (
    <ScrollView contentContainerStyle={s.page}>
      {header("أهلاً بك", "نكهة يمنية أصيلة")}
      <View style={s.hero}>
        <Text style={s.heroEyebrow}>مطاعم القوازي</Text>
        <Text style={s.heroTitle}>من النار إلى الدار</Text>
        <Text style={s.heroCopy}>أطباق تحضّر بعناية وتصل إليك بكل محبة.</Text>
        <Pressable style={s.goldButton} onPress={() => setTab("menu")}><Text style={s.goldButtonText}>تصفح القائمة</Text></Pressable>
      </View>
      <View style={s.sectionHeading}><Text style={s.sectionTitle}>الأطباق المميزة</Text><Pressable onPress={() => setTab("menu")}><Text style={s.link}>عرض القائمة</Text></Pressable></View>
      {dishes.filter(d => d.featured).map(dishCard)}
      <View style={s.bookingBanner}>
        <Text style={s.bookingTitle}>لديك عزيمة أو مناسبة؟</Text>
        <Text style={s.description}>أرسل طلب حجز أولي وسيتواصل معك فريق المطعم بعد ربط النظام.</Text>
        <Pressable style={s.outlineButton} onPress={() => setBookingOpen(true)}><Text style={s.outlineButtonText}>طلب حجز مناسبة</Text></Pressable>
      </View>
      <Text style={s.disclaimer}>الأسعار والأطباق الظاهرة بيانات تجريبية وليست قائمة المطعم المعتمدة.</Text>
    </ScrollView>
  );

  const menu = () => (
    <ScrollView contentContainerStyle={s.page}>
      {header("قائمة الطعام", "اختر ما تشتهيه")}
      <TextInput value={search} onChangeText={setSearch} placeholder="ابحث عن طبق..." placeholderTextColor={theme.colors.muted} style={s.search} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.pills}>
        {categories.map(c => pill(c, category === c, () => setCategory(c)))}
      </ScrollView>
      {visibleDishes.length ? visibleDishes.map(dishCard) : <Text style={s.empty}>لا توجد أطباق مطابقة لبحثك.</Text>}
      <Text style={s.disclaimer}>جميع المنتجات والأسعار هنا تجريبية وتحتاج اعتماد إدارة المطعم.</Text>
    </ScrollView>
  );

  const cartScreen = () => (
    <ScrollView contentContainerStyle={s.page}>
      {header("سلة الطلب", "راجع اختياراتك قبل المتابعة")}
      {!cartItems.length ? <View style={s.emptyBox}><Text style={s.empty}>سلتك فارغة حالياً</Text><Pressable style={s.goldButton} onPress={() => setTab("menu")}><Text style={s.goldButtonText}>اذهب إلى القائمة</Text></Pressable></View> :
        <>
          {cartItems.map(d => <View key={d.id} style={s.cartRow}>
            <View style={{flex:1}}><Text style={s.dishName}>{d.name}</Text><Text style={s.description}>{money(d.price)} للطبق</Text></View>
            <View style={s.qty}><Pressable onPress={() => changeQty(d.id, -1)} style={s.qtyButton}><Text style={s.qtyText}>−</Text></Pressable><Text style={s.qtyNumber}>{cart[d.id]}</Text><Pressable onPress={() => changeQty(d.id, 1)} style={s.qtyButton}><Text style={s.qtyText}>＋</Text></Pressable></View>
          </View>)}
          <Text style={s.label}>طريقة الاستلام</Text>
          <View style={s.pills}>{pill("توصيل", delivery === "توصيل", () => setDelivery("توصيل"))}{pill("استلام", delivery === "استلام", () => setDelivery("استلام"))}</View>
          <View style={s.totalRow}><Text style={s.totalLabel}>الإجمالي (دون رسوم إضافية)</Text><Text style={s.total}>{money(total)}</Text></View>
          <Pressable style={s.goldButton} onPress={placeOrder}><Text style={s.goldButtonText}>تأكيد الطلب التجريبي</Text></Pressable>
          <Text style={s.disclaimer}>الدفع والتوصيل غير متصلين بعد بخدمات فعلية.</Text>
        </>}
    </ScrollView>
  );

  const orders = () => (
    <ScrollView contentContainerStyle={s.page}>
      {header("طلباتي", "تابع طلباتك السابقة")}
      {orderPlaced ? <View style={s.bookingBanner}><Text style={s.dishName}>طلب تجريبي مسجل على هذا الجهاز</Text><Text style={s.description}>الحالة: بانتظار الربط بخادم الطلبات.</Text></View> : <View style={s.emptyBox}><Text style={s.empty}>لا توجد طلبات حتى الآن</Text><Text style={s.description}>ستظهر طلباتك هنا بعد تفعيل نظام الطلبات.</Text></View>}
    </ScrollView>
  );

  const account = () => (
    <ScrollView contentContainerStyle={s.page}>
      {header("حسابي", "إعدادات العميل")}
      <View style={s.bookingBanner}><Text style={s.dishName}>مرحباً بك في القوازي</Text><Text style={s.description}>تسجيل الدخول وحفظ العناوين والمفضلة ستُفعّل بعد ربط نظام الحسابات.</Text></View>
      <Text style={s.sectionTitle}>معلومات المطعم</Text>
      <View style={s.infoCard}><Text style={s.dishName}>العنوان</Text><Text style={s.description}>شارع إيران، صنعاء، اليمن [يرجى تأكيد العنوان]</Text></View>
      <View style={s.infoCard}><Text style={s.dishName}>التواصل</Text><Text style={s.description}>رقم الهاتف وساعات العمل [تُضاف من الإدارة]</Text></View>
      <Pressable onPress={() => setAdminLogin(true)} style={s.adminLink}><Text style={s.adminLinkText}>دخول الموظفين والإدارة</Text></Pressable>
    </ScrollView>
  );

  const admin = () => (
    <ScrollView contentContainerStyle={s.page}>
      {header("لوحة الإدارة", "واجهة أولية للموظفين المخولين")}
      <View style={s.notice}><Text style={s.noticeText}>تنبيه: هذه لوحة عرض تجريبية فقط. لا توجد مصادقة أو قاعدة بيانات أو صلاحيات آمنة مفعّلة بعد. يجب تأمينها من الخادم قبل الاستخدام الفعلي.</Text></View>
      {["إدارة الأطباق والأسعار والصور","التصنيفات والعروض والتوفر","الطلبات وحالات التنفيذ","التوصيل ورسوم المناطق","طرق الدفع","حجوزات الولائم والمناسبات","العملاء والموظفون والصلاحيات","الإشعارات والتقارير"].map(x => <View key={x} style={s.adminItem}><Text style={s.dishName}>{x}</Text><Text style={s.description}>سيتم ربط هذه الوظيفة بقاعدة البيانات.</Text></View>)}
      <Pressable style={s.outlineButton} onPress={() => {setAdminView(false); setAdminLogin(false);}}><Text style={s.outlineButtonText}>خروج من المعاينة</Text></Pressable>
    </ScrollView>
  );

  const bookingModal = () => (
    <View style={s.overlay}><View style={s.modal}>
      <Text style={s.sectionTitle}>طلب حجز مناسبة</Text>
      <TextInput value={bookingName} onChangeText={setBookingName} placeholder="الاسم" style={s.input} />
      <TextInput value={bookingDate} onChangeText={setBookingDate} placeholder="التاريخ والوقت (مثال: 20/12/2026 - 7 مساءً)" style={s.input} />
      <TextInput value={bookingGuests} onChangeText={setBookingGuests} placeholder="عدد الضيوف" keyboardType="number-pad" style={s.input} />
      <TextInput value={bookingNote} onChangeText={setBookingNote} placeholder="نوع المناسبة أو ملاحظات" style={[s.input,{minHeight:70}]} multiline />
      <Pressable style={s.goldButton} onPress={submitBooking}><Text style={s.goldButtonText}>إرسال طلب تجريبي</Text></Pressable>
      <Pressable onPress={() => setBookingOpen(false)} style={s.cancel}><Text style={s.link}>إلغاء</Text></Pressable>
    </View></View>
  );

  const loginModal = () => (
    <View style={s.overlay}><View style={s.modal}>
      <Text style={s.sectionTitle}>دخول الموظفين</Text>
      <Text style={s.description}>تسجيل الدخول الحقيقي وربط الأدوار لم يُنفذا بعد. هذه شاشة توضيحية فقط.</Text>
      <TextInput value={staffCode} onChangeText={setStaffCode} placeholder="رمز تجريبي (اكتب DEMO)" autoCapitalize="characters" style={s.input} />
      <Pressable style={s.goldButton} onPress={() => {
        if (staffCode.trim().toUpperCase() === "DEMO") { setAdminLogin(false); setAdminView(true); setStaffCode(""); }
        else Alert.alert("غير صحيح", "للمعاينة اكتب DEMO. لا تستخدم هذا كحماية فعلية.");
      }}><Text style={s.goldButtonText}>معاينة لوحة الإدارة</Text></Pressable>
      <Pressable onPress={() => setAdminLogin(false)} style={s.cancel}><Text style={s.link}>إلغاء</Text></Pressable>
    </View></View>
  );

  return (
    <SafeAreaView style={s.safe}>
      <ExpoStatusBar style="light" backgroundColor={theme.colors.burgundyDeep} />
      <StatusBar backgroundColor={theme.colors.burgundyDeep} barStyle="light-content" />
      {adminView ? admin() : tab === "home" ? home() : tab === "menu" ? menu() : tab === "cart" ? cartScreen() : tab === "orders" ? orders() : account()}
      {!adminView && <View style={s.nav}>
        {([["home","الرئيسية","⌂"],["menu","القائمة","☷"],["cart","السلة","🛒"],["orders","طلباتي","▤"],["account","حسابي","♙"]] as [Tab,string,string][]).map(([key,label,icon]) =>
          <Pressable key={key} style={s.navItem} onPress={() => setTab(key)}>
            <Text style={[s.navIcon, tab === key && s.navActive]}>{icon}{key === "cart" && count > 0 ? ` ${count}` : ""}</Text>
            <Text style={[s.navLabel, tab === key && s.navActive]}>{label}</Text>
          </Pressable>
        )}
      </View>}
      {bookingOpen && bookingModal()}
      {adminLogin && loginModal()}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:theme.colors.ivory},
  page:{padding:18,paddingBottom:36},
  header:{backgroundColor:theme.colors.burgundy,borderRadius:20,padding:20,marginBottom:18},
  brand:{color:theme.colors.gold,fontSize:15,fontWeight:"800",textAlign:"right"},
  headerTitle:{color:theme.colors.white,fontSize:25,fontWeight:"900",textAlign:"right",marginTop:8},
  headerSub:{color:"#F3E6D5",fontSize:13,textAlign:"right",marginTop:4},
  hero:{backgroundColor:theme.colors.burgundyDeep,borderRadius:24,padding:24,marginBottom:24,overflow:"hidden"},
  heroEyebrow:{color:theme.colors.gold,textAlign:"right",fontSize:14,fontWeight:"800"},
  heroTitle:{color:theme.colors.white,fontSize:30,fontWeight:"900",textAlign:"right",marginTop:12},
  heroCopy:{color:"#F4E9DE",textAlign:"right",fontSize:14,lineHeight:24,marginTop:8},
  goldButton:{backgroundColor:theme.colors.gold,padding:15,borderRadius:14,alignItems:"center",marginTop:14,minHeight:48,justifyContent:"center"},
  goldButtonText:{color:theme.colors.burgundyDeep,fontSize:15,fontWeight:"900"},
  sectionHeading:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:12},
  sectionTitle:{fontSize:19,fontWeight:"900",color:theme.colors.ink,textAlign:"right",marginBottom:12},
  link:{color:theme.colors.burgundy,fontWeight:"800"},
  dishCard:{backgroundColor:theme.colors.white,borderRadius:18,overflow:"hidden",marginBottom:14,borderWidth:1,borderColor:theme.colors.border},
  foodPlaceholder:{height:110,backgroundColor:"#EADCC8",alignItems:"center",justifyContent:"center"},
  foodEmoji:{fontSize:38},
  sampleTag:{position:"absolute",bottom:8,right:10,color:theme.colors.muted,fontSize:10},
  dishInfo:{padding:14},
  dishTitleRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:8},
  dishName:{fontSize:16,fontWeight:"900",color:theme.colors.ink,textAlign:"right"},
  price:{color:theme.colors.burgundy,fontWeight:"900",fontSize:13},
  description:{color:theme.colors.muted,fontSize:12,textAlign:"right",lineHeight:20,marginTop:5},
  addButton:{alignSelf:"flex-start",backgroundColor:theme.colors.burgundy,paddingHorizontal:16,paddingVertical:10,borderRadius:12,marginTop:12,minHeight:42,justifyContent:"center"},
  addButtonText:{color:theme.colors.white,fontWeight:"800"},
  bookingBanner:{backgroundColor:theme.colors.paper,padding:18,borderRadius:18,marginTop:14,marginBottom:14},
  bookingTitle:{fontSize:18,fontWeight:"900",textAlign:"right",color:theme.colors.burgundy},
  outlineButton:{borderWidth:1,borderColor:theme.colors.burgundy,padding:13,borderRadius:12,alignItems:"center",marginTop:12,minHeight:46,justifyContent:"center"},
  outlineButtonText:{color:theme.colors.burgundy,fontWeight:"900"},
  disclaimer:{color:theme.colors.muted,fontSize:11,textAlign:"center",lineHeight:18,marginVertical:12},
  search:{backgroundColor:theme.colors.white,borderWidth:1,borderColor:theme.colors.border,borderRadius:13,padding:13,textAlign:"right",fontSize:14,minHeight:48},
  pills:{flexDirection:"row",gap:8,paddingVertical:14,flexWrap:"wrap"},
  pill:{paddingHorizontal:14,paddingVertical:10,borderRadius:22,backgroundColor:theme.colors.paper,minHeight:42,justifyContent:"center"},
  pillActive:{backgroundColor:theme.colors.burgundy},
  pillText:{color:theme.colors.ink,fontWeight:"700"},
  pillTextActive:{color:theme.colors.white},
  empty:{textAlign:"center",color:theme.colors.muted,padding:24,fontSize:15},
  emptyBox:{alignItems:"center",padding:24,backgroundColor:theme.colors.white,borderRadius:18},
  cartRow:{backgroundColor:theme.colors.white,padding:14,borderRadius:15,marginBottom:10,flexDirection:"row",alignItems:"center",gap:12},
  qty:{flexDirection:"row",alignItems:"center",gap:10},
  qtyButton:{width:38,height:38,borderRadius:12,backgroundColor:theme.colors.paper,alignItems:"center",justifyContent:"center"},
  qtyText:{fontSize:20,color:theme.colors.burgundy,fontWeight:"900"},
  qtyNumber:{fontWeight:"900",color:theme.colors.ink},
  label:{textAlign:"right",fontWeight:"900",marginTop:12,color:theme.colors.ink},
  totalRow:{borderTopWidth:1,borderColor:theme.colors.border,paddingTop:16,marginTop:12,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
  totalLabel:{color:theme.colors.ink,fontWeight:"800"},
  total:{fontSize:18,color:theme.colors.burgundy,fontWeight:"900"},
  nav:{flexDirection:"row",backgroundColor:theme.colors.white,borderTopWidth:1,borderColor:theme.colors.border,paddingTop:8,paddingBottom:6},
  navItem:{flex:1,alignItems:"center",justifyContent:"center",minHeight:52},
  navIcon:{fontSize:17,color:theme.colors.muted},
  navLabel:{fontSize:10,color:theme.colors.muted,marginTop:3,fontWeight:"700"},
  navActive:{color:theme.colors.burgundy,fontWeight:"900"},
  infoCard:{backgroundColor:theme.colors.white,padding:15,borderRadius:15,marginBottom:10},
  adminLink:{padding:15,alignItems:"center",marginTop:18},
  adminLinkText:{color:theme.colors.burgundy,fontWeight:"900"},
  notice:{backgroundColor:"#FFF0D7",borderRadius:14,padding:14,marginBottom:14},
  noticeText:{color:"#704D17",textAlign:"right",lineHeight:22,fontSize:12},
  adminItem:{backgroundColor:theme.colors.white,padding:15,borderRadius:14,marginBottom:10,borderWidth:1,borderColor:theme.colors.border},
  overlay:{position:"absolute",top:0,bottom:0,left:0,right:0,backgroundColor:"rgba(20,10,10,0.55)",justifyContent:"center",padding:18},
  modal:{backgroundColor:theme.colors.ivory,borderRadius:22,padding:20},
  input:{backgroundColor:theme.colors.white,borderWidth:1,borderColor:theme.colors.border,borderRadius:12,padding:13,textAlign:"right",marginBottom:10,minHeight:48,color:theme.colors.ink},
  cancel:{alignItems:"center",padding:12}
});