import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Easing,
  Platform,
  Image,
  Linking,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Polyline, Stop } from 'react-native-svg';

const C = {
  bg: '#F7F3EA',
  card: '#FFFFFF',
  elevated: '#F0EBDD',
  accent: '#76B947',
  gold: '#D4A853',
  text: '#152B1D',
  muted: '#69786E',
  border: '#D9DEC9',
  ink: '#0F2318',
  danger: '#E05252',
  success: '#2F8F55',
};

const AMFI =
  'Mutual fund investments are subject to market risks. Read all scheme related documents carefully. Past performance does not guarantee future results.';

const TOP_SAFE = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;
const BOTTOM_SAFE = Platform.OS === 'android' ? 24 : 10;
const NAV_HEIGHT = 70;

const ICONS = {
  Home: require('./assets/icons/home.png'),
  Save: require('./assets/icons/save.png'),
  Borrow: require('./assets/icons/borrow.png'),
  Rewards: require('./assets/icons/reward.png'),
  Logout: require('./assets/icons/logout.png'),
  WhatsApp: require('./assets/icons/whatsapp.png'),
};

const user = {
  first: 'Saurav',
  name: 'Saurav Kumar Suman',
  initials: 'SS',
  phone: '95······41',
  pan: 'PN······0M',
  bank: 'HDFC Bank ·· 4521',
  bankShort: 'HDFC ·· 4521',
  referral: 'SAURAV47',
};

const portfolio = {
  value: 1000000,
  invested: 900000,
  return: 100000,
  xirr: '12.4%',
  credit: 500000,
  stocks: 650000,
  gold: 210000,
  fd: 140000,
  sip: 100,
};

const spark = [18, 25, 21, 30, 28, 36, 42, 39, 48, 55, 52, 62];
const chart30 = Array.from({ length: 30 }, (_, i) => 30 + Math.sin(i / 3) * 8 + i * 1.3 + (i % 5) * 1.6);

function money(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

function compactMoney(n) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2).replace(/\.00$/, '')}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  return money(n);
}

function monthlyInterest(amount) {
  return Math.round((Number(amount || 0) * 0.0999) / 12);
}

function AppShell({ children }) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      {children}
    </SafeAreaView>
  );
}

function Label({ children, style }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

function Amount({ children, hero, section, style }) {
  return <Text style={[styles.amount, hero && styles.heroAmount, section && styles.sectionAmount, style]}>{children}</Text>;
}

function Card({ children, elevated, glow, style, onPress }) {
  const body = (
    <View style={[styles.card, elevated && styles.elevated, glow && styles.glow, style]}>{children}</View>
  );
  if (!onPress) return body;
  return <TouchableOpacity activeOpacity={0.86} onPress={onPress}>{body}</TouchableOpacity>;
}

function Button({ title, secondary, disabled, onPress, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, secondary && styles.buttonSecondary, disabled && styles.buttonDisabled, style]}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonSecondaryText]}>{title}</Text>
    </TouchableOpacity>
  );
}

function Chip({ children, active, onPress, style }) {
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[styles.chip, active && styles.chipActive, style]}>
      <Text style={styles.chipText}>{children}</Text>
    </TouchableOpacity>
  );
}

function Badge({ children, color = C.accent, filled, style }) {
  return (
    <View style={[styles.badge, { borderColor: color, backgroundColor: filled ? color : `${color}22` }, style]}>
      <Text style={[styles.badgeText, { color: filled ? C.ink : color }]}>{children}</Text>
    </View>
  );
}

function Avatar({ large, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={[styles.avatar, large && styles.avatarLarge]}>
      <Text style={[styles.avatarText, large && { fontSize: 26 }]}>{user.initials}</Text>
    </TouchableOpacity>
  );
}

function LogoutButton() {
  return (
    <TouchableOpacity activeOpacity={0.8} style={styles.logout}>
      <Image source={ICONS.Logout} style={styles.logoutIcon} />
    </TouchableOpacity>
  );
}

function HelpButton() {
  const openHelp = () => {
    Linking.openURL('https://wa.me/919004311470');
  };
  return (
    <TouchableOpacity activeOpacity={0.8} style={styles.helpButton} onPress={openHelp}>
      <Image source={ICONS.WhatsApp} style={styles.helpIcon} />
      <Text style={styles.helpLabel}>Help</Text>
    </TouchableOpacity>
  );
}

function Header({ title, back, onBack, avatar, onAvatar }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {back ? (
          <TouchableOpacity style={styles.back} onPress={onBack}>
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>
        ) : avatar ? (
          <Avatar onPress={onAvatar} />
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>
      {title ? <Text style={styles.headerTitle}>{title}</Text> : <View style={{ flex: 1 }} />}
      <View style={styles.headerActions}>
        <HelpButton />
        <LogoutButton />
      </View>
    </View>
  );
}

function Sparkline({ data = spark, color = C.accent, height = 54, width = 108 }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / (max - min || 1)) * (height - 8) - 4;
      return `${x},${y}`;
    })
    .join(' ');
  return (
    <Svg width={width} height={height}>
      <Polyline points={points} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function LineChart({ data = chart30, color = C.accent }) {
  const w = 320;
  const h = 156;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * (h - 18) - 8;
    return { x, y };
  });
  const line = pts.map((p) => `${p.x},${p.y}`).join(' ');
  const fill = `M0,${h} L${pts.map((p) => `${p.x},${p.y}`).join(' L')} L${w},${h} Z`;
  return (
    <View style={styles.chartBox}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        <Defs>
          <SvgGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.22" />
            <Stop offset="1" stopColor={color} stopOpacity="0.01" />
          </SvgGradient>
        </Defs>
        <Path d={fill} fill="url(#chartFill)" />
        <Polyline points={line} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

function CircleProgress({ progress = 0, size = 84 }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.border} strokeWidth="8" fill="none" />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={C.accent}
        strokeWidth="8"
        fill="none"
        strokeDasharray={`${c} ${c}`}
        strokeDashoffset={c * (1 - progress)}
        strokeLinecap="round"
        rotation="-90"
        origin={`${size / 2}, ${size / 2}`}
      />
    </Svg>
  );
}

function BottomNav({ tab, setTab }) {
  const tabs = [
    ['Home', ICONS.Home],
    ['Save', ICONS.Save],
    ['Borrow', ICONS.Borrow],
    ['Rewards', ICONS.Rewards],
  ];
  return (
    <View style={styles.bottomNav}>
      {tabs.map(([name, icon]) => (
        <TouchableOpacity key={name} style={styles.navItem} onPress={() => setTab(name)}>
          <Image source={icon} style={[styles.navIcon, { tintColor: tab === name ? C.accent : C.muted }]} />
          <Text style={[styles.navText, tab === name && { color: C.accent }]}>{name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function Screen({ children, padBottom = true }) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.scroll, padBottom && { paddingBottom: NAV_HEIGHT + BOTTOM_SAFE + 28 }]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

function Toast({ message }) {
  if (!message) return null;
  return (
    <View style={styles.toast}>
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
}

function Disclaimer() {
  return <Text style={styles.disclaimer}>{AMFI}</Text>;
}

function DemoSwitch({ value, options, onChange }) {
  return (
    <View style={styles.demoSwitch}>
      {options.map((o) => (
        <Chip key={o.value} active={value === o.value} onPress={() => onChange(o.value)} style={{ paddingVertical: 7, flex: 1 }}>
          {o.label}
        </Chip>
      ))}
    </View>
  );
}

function HomeNew({ nav, setTooltip }) {
  const features = [
    ['₹', 'Low minimums', '₹21/day, targeting ~14% p.a. returns*'],
    ['↻', 'Hands-off investing', 'Research and rebalancing done for you'],
    ['✓', 'Fully digital', 'Set up your SIP in minutes'],
    ['⚡', 'Instant cash', 'Borrow in 10 minutes without selling'],
    ['%', 'Low-cost borrowing', 'Interest from 9.99% p.a.'],
    ['∞', 'Inclusive by design', 'No credit score needed'],
  ];
  return (
    <>
      <Card>
        <Text style={styles.heroTitle}>Start building wealth today</Text>
        <Text style={styles.sub}>Just ₹21 a day. Automatically managed.</Text>
        <Button title="Start saving" onPress={() => nav('sip1')} style={{ marginTop: 16 }} />
      </Card>
      <SipCalculator />
      <View style={styles.sectionHeader}>
        <Label>WHY BLINKMONEY</Label>
        <TouchableOpacity onPress={() => setTooltip('Based on ICICI Prudential Multi-Asset Fund historical returns. Past performance does not guarantee future results. Mutual fund investments are subject to market risks.')}>
          <Text style={styles.link}>What does * mean?</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.grid2}>
        {features.map(([icon, title, desc]) => (
          <Card key={title} style={styles.featureCard}>
            <Text style={styles.featureIcon}>{icon}</Text>
            <Text style={styles.featureTitle}>{title}</Text>
            <Text style={styles.featureDesc}>{desc}</Text>
          </Card>
        ))}
      </View>
      <Card elevated>
        <Text style={styles.quote}>“India's first all-in-one finance solution platform made for the aspirational rich.”</Text>
        <Text style={styles.sub}>Rishabh Roy, Founder</Text>
      </Card>
      <Disclaimer />
    </>
  );
}

function SipCalculator() {
  const [amount, setAmount] = useState(2000);
  const [frequency, setFrequency] = useState('Daily');
  const [horizon, setHorizon] = useState('30 Year');
  const years = Number(horizon.split(' ')[0]);
  const multiplier = frequency === 'Daily' ? 365 : frequency === 'Weekly' ? 52 : 12;
  const future = Math.round(amount * multiplier * years * (1 + years * 0.095));
  const amountProgress = (amount - 100) / 1900;
  const sliderWidth = useRef(0);
  const updateAmountFromX = (x) => {
    const width = sliderWidth.current || 1;
    const pct = Math.max(0, Math.min(1, x / width));
    const next = Math.round((100 + pct * 1900) / 50) * 50;
    setAmount(Math.max(100, Math.min(2000, next)));
  };
  return (
    <View>
      <Text style={styles.calculatorTitle}>SIP Calculator</Text>
      <Card style={styles.calcShell}>
        <View style={styles.calcResult}>
          <Text style={styles.calcLead}>{money(amount)} {frequency.toLowerCase()} for {years} years could grow to</Text>
          <Text style={styles.calcAmount}>{money(future)}</Text>
        </View>
        <Pressable
          style={styles.calcSlider}
          onLayout={(e) => { sliderWidth.current = e.nativeEvent.layout.width; }}
          onPress={(e) => updateAmountFromX(e.nativeEvent.locationX)}
          onTouchMove={(e) => updateAmountFromX(e.nativeEvent.locationX)}
        >
          <View style={styles.calcSliderTrack}>
            <View style={[styles.calcSliderFill, { width: `${amountProgress * 100}%` }]} />
          </View>
          <View style={[styles.calcKnob, { left: `${amountProgress * 100}%` }]} />
          <View style={styles.calcRangeLabels}>
            <Text style={styles.calcRangeText}>₹100</Text>
            <Text style={styles.calcRangeText}>₹2,000</Text>
          </View>
        </Pressable>
        <View style={styles.calcSegment}>
          {['Daily', 'Weekly', 'Monthly'].map((x) => (
            <TouchableOpacity key={x} onPress={() => setFrequency(x)} style={[styles.calcSegmentItem, frequency === x && styles.calcSegmentActive]}>
              <Text style={styles.calcSegmentText}>{x}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.calcYears}>
          {['1 Year', '5 Year', '10 Year', '30 Year'].map((x) => (
            <TouchableOpacity key={x} onPress={() => setHorizon(x)} style={[styles.calcYearItem, horizon === x && styles.calcYearActive]}>
              <Text style={styles.calcYearText}>{x}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity>
          <Text style={styles.calcLink}>how it is calculated?</Text>
        </TouchableOpacity>
      </Card>
    </View>
  );
}

function HomeReturning({ nav, hidden, setHidden, setTab }) {
  const value = hidden ? '••••••' : money(portfolio.value);
  return (
    <>
      <Card>
        <View style={styles.rowBetween}>
          <Label>TOTAL ASSET VALUE</Label>
          <TouchableOpacity onPress={() => setHidden(!hidden)}><Text style={styles.eye}>{hidden ? 'Show' : 'Hide'}</Text></TouchableOpacity>
        </View>
        <View style={styles.rowBetween}>
          <Amount hero>{value}</Amount>
          <Sparkline />
        </View>
        <View style={styles.stats3}>
          <Stat label="Invested" value={hidden ? '••••' : money(portfolio.invested)} />
          <Stat label="Current Value" value={value} />
          <Stat label="XIRR" value="↗ 12.4%" valueStyle={{ color: C.success }} />
        </View>
      </Card>
      <Card elevated glow onPress={() => setTab('Borrow')}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Label>CREDIT AVAILABLE</Label>
            <Amount section>Borrow up to {money(portfolio.credit)}</Amount>
          </View>
          <Button title="Get credit →" secondary onPress={() => setTab('Borrow')} style={styles.smallButton} />
        </View>
      </Card>
      <View style={styles.assetGrid}>
        <AssetCard name="STOCKS" icon="▥" value={portfolio.stocks} ret="+8.2%" onPress={() => nav('asset', { asset: 'stocks' })} />
        <AssetCard name="GOLD" icon="●" value={portfolio.gold} ret="+3.4%" gold onPress={() => nav('asset', { asset: 'gold' })} />
      </View>
      <AssetCard name="FIXED DEPOSIT" icon="▣" value={portfolio.fd} ret="Interest 7.1% p.a." gold full onPress={() => nav('asset', { asset: 'fd' })} />
      <View style={styles.sectionHeader}>
        <Label>RECENT TRANSACTIONS</Label>
        <TouchableOpacity onPress={() => nav('transactions')}><Text style={styles.link}>See all →</Text></TouchableOpacity>
      </View>
      <Card>
        <Transaction icon="▥" title="SIP — Stocks" date="18 May 2026" amount="-₹40" danger />
        <Transaction icon="●" title="SIP — Gold" date="18 May 2026" amount="-₹35" danger gold />
        <Transaction icon="↗" title="Portfolio returns" date="This week" amount="+₹1,240" />
      </Card>
      <Disclaimer />
    </>
  );
}

function Stat({ label, value, valueStyle }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, valueStyle]}>{value}</Text>
    </View>
  );
}

function AssetCard({ name, icon, value, ret, gold, full, onPress }) {
  return (
    <Card onPress={onPress} style={[full ? styles.assetFull : styles.assetHalf]}>
      <Text style={[styles.assetIcon, gold && { color: C.gold }]}>{icon}</Text>
      <Label>{name}</Label>
      <Amount section>{money(value)}</Amount>
      <Text style={[styles.positive, gold && { color: ret.startsWith('Interest') ? C.muted : C.success }]}>{ret}</Text>
      {!full && <Sparkline color={gold ? C.gold : C.accent} width={118} height={42} data={gold ? [12, 15, 13, 18, 17, 21, 24] : spark} />}
    </Card>
  );
}

function Transaction({ icon, title, date, amount, danger, gold }) {
  return (
    <View style={styles.txRow}>
      <View style={styles.txIcon}><Text style={{ color: gold ? C.gold : C.accent }}>{icon}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.txTitle}>{title}</Text>
        <Text style={styles.subTiny}>{date}</Text>
      </View>
      <Text style={[styles.txAmount, { color: danger ? C.danger : C.success }]}>{amount}</Text>
    </View>
  );
}

function Home({ nav, setTab, state, setState }) {
  const [hidden, setHidden] = useState(false);
  const [tooltip, setTooltip] = useState('');
  return (
    <>
      <Header avatar onAvatar={() => nav('profile')} />
      <Screen>
        <View style={styles.homeGreeting}>
          <View>
            <Text style={styles.greeting}>Hey Saurav{state === 'returning' ? '!' : ''}</Text>
            <Text style={styles.sub}>{state === 'returning' ? 'Your portfolio grew ₹1,240 this week 📈' : 'Welcome to BlinkMoney'}</Text>
          </View>
        </View>
        <DemoSwitch
          value={state}
          onChange={setState}
          options={[{ value: 'returning', label: 'Returning' }, { value: 'new', label: 'New user' }]}
        />
        {state === 'new' ? <HomeNew nav={nav} setTooltip={setTooltip} /> : <HomeReturning nav={nav} hidden={hidden} setHidden={setHidden} setTab={setTab} />}
      </Screen>
      <InfoModal message={tooltip} onClose={() => setTooltip('')} />
    </>
  );
}

function Save({ nav, setTab, state, setState }) {
  const active = state === 'active';
  return (
    <>
      <Header />
      <Screen>
        <DemoSwitch value={state} onChange={setState} options={[{ value: 'active', label: 'Active SIP' }, { value: 'empty', label: 'Empty' }]} />
        <Card>
          <View style={styles.rowBetween}>
            <Label>TOTAL BALANCE</Label>
            <Text style={styles.eye}>Hide</Text>
          </View>
          <Amount hero>{active ? money(portfolio.value) : '₹0'}</Amount>
          <View style={styles.stats3}>
            <Stat label="Total Return" value={active ? '₹1,00,000 (11.1%)' : '₹0 (0.0%)'} valueStyle={active ? { color: C.success } : null} />
            <Stat label="Invested" value={active ? money(portfolio.invested) : '₹0'} />
            <Stat label="1Y CAGR" value={active ? '12.4%' : '0.0%'} />
          </View>
        </Card>
        <View style={styles.ctaRow}>
          <Button title="Save more" onPress={() => nav('sip1')} style={{ flex: 1 }} />
          <Button title="Get credit" secondary onPress={() => setTab('Borrow')} style={{ flex: 1 }} />
        </View>
        <View style={styles.sectionHeader}><Label>MY SIPS</Label></View>
        {active ? <ActiveSipCard /> : <GhostSipCard nav={nav} />}
        {active && (
          <View style={styles.actionChips}>
            {['Pause SIP', 'Upgrade amount', 'Redeem funds'].map((x) => <Chip key={x}>{x}</Chip>)}
          </View>
        )}
        <QuickAccess />
        <Disclaimer />
      </Screen>
    </>
  );
}

function ActiveSipCard() {
  return (
    <Card>
      <Text style={styles.cardTitle}>ICICI Prudential Multi-Asset Fund — Growth</Text>
      <View style={styles.rowBetween}>
        <Badge filled>DAILY · ₹100</Badge>
        <Text style={styles.sub}>Next debit: Tomorrow</Text>
      </View>
      <View style={styles.stats3}>
        <Stat label="Total invested" value="₹36,500" />
        <Stat label="Current value" value="₹40,600" />
        <Stat label="Return" value="+11.2%" valueStyle={{ color: C.success }} />
      </View>
    </Card>
  );
}

function GhostSipCard({ nav }) {
  return (
    <Card elevated style={{ opacity: 0.9 }}>
      <View style={styles.skeletonWide} />
      <View style={styles.skeletonSmall} />
      <View style={styles.skeletonRow}>
        <View style={styles.skeletonBlock} />
        <View style={styles.skeletonBlock} />
      </View>
      <Button title="Start your first SIP" onPress={() => nav('sip1')} />
      <Text style={[styles.sub, { textAlign: 'center', marginTop: 8 }]}>Takes less than 2 minutes.</Text>
    </Card>
  );
}

function QuickAccess() {
  return (
    <View>
      <View style={styles.sectionHeader}><Label>QUICK ACCESS</Label></View>
      <View style={styles.quickRow}>
        {['Transactions', 'Nominees', 'Upgrade amount'].map((x, i) => (
          <View key={x} style={styles.quickItem}>
            <View style={styles.quickCircle}><Text style={styles.quickIcon}>{['↕', '👤', '+'][i]}</Text></View>
            <Text style={styles.quickLabel}>{x}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function SipStep1({ nav }) {
  const [amount, setAmount] = useState(100);
  const [freq, setFreq] = useState('Daily');
  const [horizon, setHorizon] = useState('5Y');
  const projection = { '1Y': amount * 390, '5Y': 264331, '10Y': 1340000, '30Y': 17117933 }[horizon];
  return (
    <>
      <Header title="SET SIP" back onBack={() => nav('back')} />
      <Screen>
        <Progress total={3} step={1} />
        <Text style={styles.pageTitle}>Set your daily SIP</Text>
        <View style={styles.toggle}>
          {['Daily', 'Monthly'].map((x) => <TouchableOpacity key={x} onPress={() => setFreq(x)} style={[styles.toggleSide, freq === x && styles.toggleActive]}><Text style={[styles.toggleText, freq === x && { color: C.ink }]}>{x}</Text></TouchableOpacity>)}
        </View>
        <TouchableOpacity style={styles.bigRupee} onPress={() => {}}>
          <Amount hero>{money(amount)}</Amount>
        </TouchableOpacity>
        <View style={styles.chipWrap}>
          {[51, 101, 501].map((n) => (
            <Chip key={n} active={amount === n} onPress={() => setAmount(n)}>
              ₹{n}{n === 101 ? '  POPULAR' : ''}
            </Chip>
          ))}
          <Chip onPress={() => setAmount(1000)}>Custom</Chip>
        </View>
        <Card elevated>
          <Text style={styles.cardTitle}>↗ Just {money(amount)} a day could grow to {money(projection)} in {horizon.replace('Y', ' yrs')}.</Text>
          <View style={styles.chipWrap}>
            {['1Y', '5Y', '10Y', '30Y'].map((x) => <Chip key={x} active={horizon === x} onPress={() => setHorizon(x)}>{x}</Chip>)}
          </View>
          <Text style={styles.subTiny}>Assumed at 14% p.a. based on past performance. Mutual fund investments are subject to market risks. Past performance does not guarantee future results.</Text>
        </Card>
        <Button title="Continue →" onPress={() => nav('sip2', { amount })} />
      </Screen>
    </>
  );
}

function SipStep2({ nav, route }) {
  const [open, setOpen] = useState(false);
  const amount = route?.amount || 100;
  const rows = [
    ['Stocks', 40, C.success, '▥'],
    ['Gold', 35, C.gold, '●'],
    ['FD', 25, C.gold, '▣'],
  ];
  return (
    <>
      <Header title="REVIEW SIP" back onBack={() => nav('back')} />
      <Screen>
        <Progress total={3} step={2} />
        <Text style={styles.pageTitle}>Your money is split across 3 assets</Text>
        <Text style={styles.sub}>ICICI Prudential Multi-Asset Fund — Growth · INF109K01761</Text>
        <Card>
          {rows.map(([name, pct, color, icon]) => (
            <View key={name} style={styles.allocRow}>
              <View style={styles.rowBetween}>
                <Text style={styles.txTitle}>{icon} {name}</Text>
                <Text style={styles.txAmount}>{money(Math.round(amount * pct / 100))} ({pct}%)</Text>
              </View>
              <View style={styles.bar}><View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} /></View>
            </View>
          ))}
        </Card>
        <Card elevated><Text style={styles.sub}>ⓘ You can modify or pause your SIP anytime</Text></Card>
        <Card onPress={() => setOpen(!open)}>
          <View style={styles.rowBetween}><Text style={styles.cardTitle}>Why this split?</Text><Text style={styles.link}>{open ? 'Hide' : 'Expand'}</Text></View>
          {open && <Text style={styles.sub}>This mix balances equity growth, gold stability, and FD predictability so your daily SIP is diversified from day one.</Text>}
        </Card>
        <Button title="Confirm SIP →" onPress={() => nav('sip3')} />
        <Disclaimer />
      </Screen>
    </>
  );
}

function SipStep3({ nav }) {
  const pulse = usePulse();
  return (
    <>
      <Header title="SUCCESS" back onBack={() => nav('back')} />
      <Screen>
        <View style={styles.successCenter}>
          <Animated.View style={[styles.cube, { transform: [{ scale: pulse }] }]}>
            <View style={[styles.cubeCell, { backgroundColor: C.success }]}><Text style={styles.cubeText}>Stocks</Text></View>
            <View style={[styles.cubeCell, { backgroundColor: C.gold }]}><Text style={styles.cubeText}>Gold</Text></View>
            <View style={[styles.cubeCell, { backgroundColor: C.elevated }]}><Text style={styles.cubeText}>FD</Text></View>
          </Animated.View>
          <Text style={styles.successTitle}>Your first SIP is live!</Text>
          <Text style={styles.sub}>₹100 is now working for you every day.</Text>
        </View>
        <View style={styles.pillRow}>
          {['Next debit: Tomorrow', 'In 10 years: ₹13.4L', 'Asset classes: 3'].map((x) => <Badge key={x}>{x}</Badge>)}
        </View>
        <Button title="Share your milestone" onPress={() => Share.share({ message: `Just started my daily SIP on BlinkMoney 🌱 ₹100/day growing across Stocks, Gold & FD. Use my code ${user.referral} to get ₹100 off. [link]` })} />
        <Button title="Go to my portfolio" secondary onPress={() => nav('tab', { tab: 'Save' })} />
      </Screen>
    </>
  );
}

function usePulse() {
  const value = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(value, { toValue: 1.06, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(value, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, [value]);
  return value;
}

function Progress({ total, step }) {
  return (
    <View style={styles.progress}>
      {Array.from({ length: total }, (_, i) => <View key={i} style={[styles.progressSeg, i < step && styles.progressOn]} />)}
    </View>
  );
}

function Borrow({ nav, state, setState }) {
  return (
    <>
      <Header />
      <Screen>
        <DemoSwitch
          value={state}
          onChange={setState}
          options={[{ value: 'eligible', label: 'Eligible' }, { value: 'locked', label: 'Locked' }, { value: 'loan', label: 'Loan' }]}
        />
        {state === 'locked' && <BorrowLocked nav={nav} />}
        {state === 'eligible' && <BorrowEligible nav={nav} />}
        {state === 'loan' && <BorrowLoan />}
      </Screen>
    </>
  );
}

function BorrowLocked({ nav }) {
  return (
    <>
      <Card style={styles.centerCard}>
        <Text style={styles.lockIcon}>🔒</Text>
        <Text style={styles.heroTitle}>Credit unlocks when you save.</Text>
        <Text style={styles.sub}>Start a SIP of ₹21/day. In 30 days you'll unlock instant credit against your portfolio — no credit score needed.</Text>
        <View style={styles.center}><CircleProgress progress={0} /><Text style={styles.sub}>Days until unlock: 30</Text></View>
        <Button title="Start saving to unlock" onPress={() => nav('sip1')} />
      </Card>
      <HowItWorks steps={['Invest in your SIP', 'Build portfolio value', 'Unlock instant credit']} />
    </>
  );
}

function BorrowEligible({ nav }) {
  const [amount, setAmount] = useState('100000');
  const [mode, setMode] = useState('monthly');
  const shown = mode === 'monthly' ? monthlyInterest(amount) : monthlyInterest(amount) * 12;
  return (
    <>
      <LinearGradient colors={[C.card, C.elevated]} style={[styles.card, styles.glow]}>
        <Label>CREDIT AVAILABLE</Label>
        <Amount hero>{money(portfolio.credit)}</Amount>
        <Text style={styles.sub}>Based on your portfolio value of ₹10,00,000.</Text>
      </LinearGradient>
      <View style={styles.assetGrid}>
        <Card style={styles.assetHalf}><Label>INTEREST RATE</Label><Amount section>9.99% p.a.</Amount><Text style={styles.subTiny}>Pay only monthly interest</Text></Card>
        <Card style={styles.assetHalf}><Label>PORTFOLIO VALUE</Label><Amount section>₹10,00,000</Amount><Text style={styles.subTiny}>Your collateral</Text></Card>
      </View>
      <Card elevated><Text style={styles.sub}>✓ Your investments stay invested. Your SIP continues. We only pledge — never sell.</Text></Card>
      <Button title="Apply for credit" onPress={() => nav('loan1')} />
      <HowItWorks steps={['Your mutual funds are pledged as collateral — funds are not sold.', 'Money reaches your bank account in 10 minutes.', 'Pay only monthly interest. Repay the principal whenever you want.']} />
      <Card>
        <Text style={styles.cardTitle}>What can I borrow today?</Text>
        <View style={styles.inputShell}><Text style={styles.rupeePrefix}>₹</Text><TextInput value={amount} onChangeText={(t) => setAmount(t.replace(/[^0-9]/g, ''))} keyboardType="number-pad" style={styles.input} /></View>
        <View style={styles.chipWrap}>{['monthly', 'annually'].map((x) => <Chip key={x} active={mode === x} onPress={() => setMode(x)}>{x}</Chip>)}</View>
        <Amount section>{mode === 'monthly' ? 'Monthly' : 'Annual'} interest: {money(shown)}</Amount>
      </Card>
    </>
  );
}

function BorrowLoan() {
  return (
    <>
      <Card>
        <Badge color={C.danger}>ACTIVE LOAN</Badge>
        <Amount hero>₹1,50,000</Amount>
        <Text style={styles.sub}>Outstanding</Text>
        <View style={styles.stats3}>
          <Stat label="Monthly interest" value="₹1,249" />
          <Stat label="Next debit" value="Jun 1, 2026" />
          <Stat label="Due in" value="14 days" />
        </View>
        <View style={styles.ctaRow}><Button title="Make a payment" style={{ flex: 1 }} /><Button title="Repay fully" secondary style={{ flex: 1 }} /></View>
      </Card>
      <Card elevated><Text style={styles.cardTitle}>Collateral</Text><Text style={styles.sub}>ICICI Prudential Multi-Asset Fund — ₹3,00,000 pledged</Text></Card>
      <Card><Label>WHAT CAN I BORROW MORE?</Label><Amount section>₹3,50,000</Amount><Text style={styles.sub}>Remaining credit available</Text></Card>
    </>
  );
}

function HowItWorks({ steps }) {
  return (
    <Card>
      <Label>HOW IT WORKS</Label>
      {steps.map((s, i) => (
        <View key={s} style={styles.stepRow}>
          <View style={styles.stepBadge}><Text style={styles.stepNum}>{i + 1}</Text></View>
          <Text style={styles.stepText}>{s}</Text>
        </View>
      ))}
    </Card>
  );
}

function Rewards({ nav, toast }) {
  return (
    <>
      <Header />
      <Screen>
        <Card style={styles.rewardHero}>
          <View style={styles.giftCircle}><Text style={styles.gift}>🎁</Text></View>
          <Text style={styles.heroTitle}>Invite friends to BlinkMoney</Text>
          <Text style={styles.sub}>Share your code. Both of you earn ₹100 when they complete their first SIP.</Text>
          <View style={styles.pillRow}><Badge filled>You earn ₹100</Badge><Badge>Friend earns ₹100</Badge></View>
        </Card>
        <Card elevated>
          <Label>YOUR REFERRAL CODE</Label>
          <View style={styles.rowBetween}>
            <Text style={styles.code}>{user.referral}</Text>
            <TouchableOpacity onPress={() => toast('Copied!')}><Text style={styles.copy}>Copy</Text></TouchableOpacity>
          </View>
        </Card>
        <Button title="Share invite" onPress={() => Share.share({ message: `Hey! I've been saving daily on BlinkMoney 🌱 — Stocks, Gold & FD in one SIP. Use my code ${user.referral} and we both get ₹100. Download: [link]` })} />
        <Card>
          <Label>YOUR IMPACT</Label>
          <View style={styles.stats3}><Stat label="Invited" value="3" /><Stat label="Completed SIP" value="1" /><Stat label="Earned" value="₹100" /></View>
        </Card>
        <Card>
          <Text style={styles.cardTitle}>♛ TOP REFERRERS THIS MONTH</Text>
          {['Rohan M. — 12 referrals / ₹1,200 earned', 'Priya S. — 9 referrals / ₹900 earned', 'You — 1 referral / ₹100 earned'].map((x, i) => (
            <View key={x} style={[styles.leaderRow, i === 2 && styles.leaderYou]}><Text style={styles.txTitle}>{i + 1}. {x}</Text></View>
          ))}
          <Text style={styles.sub}>Top 3 this month get a ₹500 bonus.</Text>
        </Card>
        <Disclaimer />
      </Screen>
    </>
  );
}

function Profile({ nav, setTab, toast }) {
  const [push, setPush] = useState(true);
  return (
    <>
      <Header title="PROFILE" back onBack={() => nav('back')} />
      <Screen>
        <View style={styles.profileTop}>
          <Avatar large />
          <View style={styles.row}>
            <Text style={styles.profileName}>{user.name}</Text>
            <TouchableOpacity onPress={() => nav('kyc1')}><Badge color={C.success}>KYC COMPLETE ✓</Badge></TouchableOpacity>
          </View>
          <Text style={styles.sub}>{user.phone}</Text>
        </View>
        <ProfileSection title="GENERAL">
          <Row title="Account details" onPress={() => nav('account')} />
          <Row title="Security & Privacy" onPress={() => nav('security')} />
          <Row title="Linked bank account" right={`${user.bankShort}  Change`} onPress={() => nav('placeholder', { title: 'LINKED BANK ACCOUNT' })} />
          <Row title="Tax documents" right="P&L & Capital Gains" onPress={() => nav('tax')} />
        </ProfileSection>
        <ProfileSection title="SETTINGS">
          <Row title="Push notifications" right={<Switch value={push} onValueChange={setPush} trackColor={{ true: C.accent, false: C.border }} thumbColor={C.text} />} />
          <Row title="Language" right="English" onPress={() => nav('sheet', { title: 'Language', options: ['English selected', 'Hindi', 'Tamil'] })} />
          <Row title="Theme" right="System Default" onPress={() => nav('sheet', { title: 'Theme', options: ['Light', 'Dark', 'System Default selected'] })} />
        </ProfileSection>
        <ProfileSection title="HELP"><Row title="Support and FAQ's" onPress={() => nav('support')} /></ProfileSection>
        <ProfileSection title="ABOUT">
          <Row title="About us" onPress={() => nav('about')} />
          <Row title="Terms of service" onPress={() => nav('placeholder', { title: 'TERMS OF SERVICE' })} />
          <Row title="Refer and earn" onPress={() => { nav('back'); setTab('Rewards'); }} />
          <Row title="App version" right="1.4.5" chevron={false} />
        </ProfileSection>
        <Text style={styles.footerText}>Designed to help your savings grow regularly{'\n'}AMFI registered Mutual Fund Distributor{'\n'}Capline ventures private limited ARN319535{'\n'}🇮🇳 Made in India ❤️</Text>
      </Screen>
    </>
  );
}

function ProfileSection({ title, children }) {
  return <View><Label style={{ marginTop: 18, marginBottom: 8 }}>{title}</Label><Card>{children}</Card></View>;
}

function Row({ title, right, onPress, chevron = true, danger }) {
  return (
    <TouchableOpacity activeOpacity={onPress ? 0.75 : 1} onPress={onPress} style={styles.profileRow}>
      <Text style={[styles.rowTitle, danger && { color: C.danger }]}>{title}</Text>
      <View style={styles.rowRight}>{typeof right === 'string' ? <Text style={styles.rowRightText}>{right}</Text> : right}{chevron && onPress && <Text style={styles.chev}>›</Text>}</View>
    </TouchableOpacity>
  );
}

function Account({ nav, toast }) {
  const rows = [['Full name', user.name], ['PAN', user.pan], ['Date of birth', '29 January 2004'], ['Gender', 'Male'], ['Email', 's·····@gmail.com'], ['KYC status', 'KYC Complete ✓']];
  return (
    <>
      <Header title="ACCOUNT DETAILS" back onBack={() => nav('back')} />
      <Screen>
        <Card>{rows.map(([a, b]) => <View key={a} style={styles.detailRow}><Text style={styles.sub}>{a}</Text><Text style={styles.txTitle}>{b}</Text></View>)}</Card>
        <Button title="Update details" onPress={() => toast('Please contact support to update KYC details.')} />
      </Screen>
    </>
  );
}

function Security({ nav }) {
  const [bio, setBio] = useState(true);
  return (
    <>
      <Header title="SECURITY & PRIVACY" back onBack={() => nav('back')} />
      <Screen>
        <Card>
          <Row title="Change MPIN" onPress={() => nav('placeholder', { title: 'CHANGE MPIN' })} />
          <Row title="Biometric login" right={<Switch value={bio} onValueChange={setBio} trackColor={{ true: C.accent, false: C.border }} thumbColor={C.text} />} />
          <Row title="Two-factor authentication" onPress={() => nav('placeholder', { title: 'TWO-FACTOR AUTHENTICATION' })} />
          <Row title="Data privacy" onPress={() => nav('placeholder', { title: 'DATA PRIVACY' })} />
          <Row title="Delete account" danger onPress={() => nav('sheet', { title: 'Delete account', options: ['This will close your BlinkMoney profile after all dues and redemptions are settled.', 'Cancel', 'Request deletion'] })} />
        </Card>
      </Screen>
    </>
  );
}

function Support({ nav }) {
  const [open, setOpen] = useState('');
  const faqs = ['What is BlinkMoney?', 'Who is eligible?', 'What mutual funds are eligible?', 'What documents are required?', 'How much can I borrow?', 'What are the interest rates?'];
  return (
    <>
      <Header title="SUPPORT & FAQS" back onBack={() => nav('back')} />
      <Screen>
        <Button title="Chat with us on WhatsApp" />
        <Card>
          {faqs.map((q) => (
            <TouchableOpacity key={q} onPress={() => setOpen(open === q ? '' : q)} style={styles.faqItem}>
              <View style={styles.rowBetween}><Text style={styles.txTitle}>{q}</Text><Text style={styles.link}>{open === q ? '−' : '+'}</Text></View>
              {open === q && <Text style={styles.sub}>BlinkMoney is a mock fintech experience in this demo. Actual eligibility, documents, limits, and rates would depend on verified user and partner data.</Text>}
            </TouchableOpacity>
          ))}
        </Card>
      </Screen>
    </>
  );
}

function AssetDetail({ nav, route, toast }) {
  const data = {
    stocks: ['STOCKS', portfolio.stocks, '+8.2%', portfolio.invested * 0.4, C.accent, '40% of your portfolio — provides equity growth.'],
    gold: ['GOLD', portfolio.gold, '+3.4%', portfolio.invested * 0.35, C.gold, '35% of your portfolio — adds stability during volatile markets.'],
    fd: ['FIXED DEPOSIT', portfolio.fd, '7.1% p.a.', portfolio.invested * 0.25, C.gold, '25% of your portfolio — provides predictable income.'],
  }[route?.asset || 'stocks'];
  const [range, setRange] = useState('1M');
  return (
    <>
      <Header title={data[0]} back onBack={() => nav('back')} />
      <Screen>
        <Card>
          <Label>CURRENT VALUE</Label>
          <Amount hero>{money(data[1])}</Amount>
          <Text style={[styles.positive, { color: data[4] === C.gold && data[0] === 'FIXED DEPOSIT' ? C.muted : C.success }]}>↗ {data[2]}</Text>
          <Text style={styles.sub}>Total invested {money(data[3])}</Text>
        </Card>
        <Card>
          <LineChart color={data[4]} />
          <View style={styles.chipWrap}>{['1W', '1M', '3M', '1Y', 'All'].map((x) => <Chip key={x} active={range === x} onPress={() => setRange(x)}>{x}</Chip>)}</View>
        </Card>
        <Card elevated><Text style={styles.cardTitle}>Allocation</Text><Text style={styles.sub}>{data[5]}</Text></Card>
        <Card>
          <Label>RECENT TRANSACTIONS</Label>
          <Transaction icon="−" title={`SIP — ${data[0]}`} date="18 May 2026" amount="-₹40" danger gold={data[4] === C.gold} />
          <Transaction icon="−" title={`SIP — ${data[0]}`} date="17 May 2026" amount="-₹40" danger gold={data[4] === C.gold} />
          <Transaction icon="−" title={`SIP — ${data[0]}`} date="16 May 2026" amount="-₹40" danger gold={data[4] === C.gold} />
        </Card>
        <Button title="Add more to this asset" onPress={() => toast('Feature coming soon.')} />
        <Disclaimer />
      </Screen>
    </>
  );
}

function Kyc1({ nav }) {
  const [pan, setPan] = useState('');
  const [name, setName] = useState('');
  const [dob, setDob] = useState(['', '', '']);
  const [gender, setGender] = useState('');
  const complete = pan && name && dob.every(Boolean) && gender;
  return (
    <>
      <Header title="KYC" back onBack={() => nav('back')} />
      <Screen>
        <Progress total={3} step={1} />
        <Text style={styles.kycTitle}>Verify your PAN</Text>
        <Text style={styles.sub}>KYC verification is required for investments</Text>
        <Field placeholder="ABCDE1234F" value={pan} onChangeText={setPan} />
        <Field placeholder="e.g. Rahul Sharma" value={name} onChangeText={setName} />
        <View style={styles.dobRow}>{['DD', 'MM', 'YYYY'].map((p, i) => <TextInput key={p} placeholder={p} placeholderTextColor={C.muted} value={dob[i]} onChangeText={(t) => setDob(dob.map((x, ix) => ix === i ? t.replace(/[^0-9]/g, '') : x))} keyboardType="number-pad" style={[styles.field, { flex: 1 }]} />)}</View>
        <View style={styles.chipWrap}>{['Male', 'Female', 'Other'].map((x) => <Chip key={x} active={gender === x} onPress={() => setGender(x)}>{x}</Chip>)}</View>
        {!complete && <Text style={styles.warn}>Complete required fields</Text>}
        <Button title="Continue" disabled={!complete} onPress={() => nav('kyc2')} />
      </Screen>
    </>
  );
}

function Field(props) {
  return <TextInput {...props} placeholderTextColor={C.muted} style={styles.field} />;
}

function Kyc2({ nav }) {
  useEffect(() => {
    const t = setTimeout(() => nav('kyc3'), 2000);
    return () => clearTimeout(t);
  }, []);
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(spin, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: true })).start();
  }, [spin]);
  return (
    <>
      <Header title="KYC" back onBack={() => nav('back')} />
      <View style={styles.fullCenter}>
        <Animated.View style={[styles.spinner, { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]} />
        <Text style={styles.pageTitle}>Verifying your PAN...</Text>
        <Text style={styles.sub}>This usually takes a few seconds.</Text>
      </View>
    </>
  );
}

function Kyc3({ nav }) {
  const scale = usePulse();
  return (
    <>
      <Header title="KYC" back onBack={() => nav('back')} />
      <Screen>
        <View style={styles.successCenter}>
          <Animated.View style={[styles.checkCircle, { transform: [{ scale }] }]}><Text style={styles.check}>✓</Text></Animated.View>
          <Text style={styles.kycTitle}>KYC Verified!</Text>
          <Text style={styles.sub}>You're all set to invest and borrow.</Text>
        </View>
        <Button title="Start investing" onPress={() => nav('sip1')} />
      </Screen>
    </>
  );
}

function Loan1({ nav }) {
  const [amount, setAmount] = useState(50000);
  const clamp = (n) => Math.max(10000, Math.min(500000, Math.round(n / 5000) * 5000));
  return (
    <>
      <Header title="APPLY" back onBack={() => nav('back')} />
      <Screen>
        <Progress total={2} step={1} />
        <Text style={styles.pageTitle}>How much do you need?</Text>
        <View style={styles.inputShell}><Text style={styles.rupeePrefix}>₹</Text><TextInput value={String(amount)} onChangeText={(t) => setAmount(clamp(Number(t.replace(/[^0-9]/g, '')) || 0))} keyboardType="number-pad" style={styles.input} /></View>
        <View style={styles.sliderTrack}><View style={[styles.sliderFill, { width: `${((amount - 10000) / 490000) * 100}%` }]} /></View>
        <View style={styles.chipWrap}>{[10000, 50000, 100000, 500000].map((n) => <Chip key={n} active={amount === n} onPress={() => setAmount(n)}>{money(n)}</Chip>)}</View>
        <Card elevated><Amount section>Monthly interest: {money(monthlyInterest(amount))}</Amount></Card>
        <Text style={styles.sub}>Collateral: ICICI Prudential Multi-Asset Fund — ₹10,00,000 pledged.</Text>
        <Text style={styles.sub}>Your SIP continues. Funds are pledged, not sold.</Text>
        <Button title="Review & confirm →" onPress={() => nav('loan2', { amount })} />
      </Screen>
    </>
  );
}

function Loan2({ nav, route }) {
  const [agree, setAgree] = useState(false);
  const amount = route?.amount || 50000;
  return (
    <>
      <Header title="CONFIRM" back onBack={() => nav('back')} />
      <Screen>
        <Progress total={2} step={2} />
        <Card>
          {[
            ['Amount', money(amount)],
            ['Interest rate', '9.99% p.a.'],
            ['Monthly interest', money(monthlyInterest(amount))],
            ['Processing time', '~10 minutes'],
            ['Collateral', 'ICICI Prudential Multi-Asset Fund'],
          ].map(([a, b]) => <View key={a} style={styles.detailRow}><Text style={styles.sub}>{a}</Text><Text style={styles.txTitle}>{b}</Text></View>)}
        </Card>
        <Card elevated><Text style={styles.sub}>Money will be sent to {user.bank}.</Text></Card>
        <TouchableOpacity style={styles.checkRow} onPress={() => setAgree(!agree)}>
          <View style={[styles.checkbox, agree && styles.checkboxOn]}>{agree && <Text style={styles.checkboxText}>✓</Text>}</View>
          <Text style={styles.sub}>I agree to the loan terms and pledge agreement.</Text>
        </TouchableOpacity>
        <Button disabled={!agree} title={`Get ${money(amount)} now`} onPress={() => nav('loanSuccess', { amount })} />
      </Screen>
    </>
  );
}

function LoanSuccess({ nav, route }) {
  return (
    <>
      <Header title="SUCCESS" back onBack={() => nav('back')} />
      <Screen>
        <View style={styles.successCenter}>
          <View style={styles.checkCircle}><Text style={styles.check}>✓</Text></View>
          <Text style={styles.successTitle}>{money(route?.amount || 50000)} is on its way!</Text>
          <Text style={styles.sub}>Reaches HDFC Bank ·· 4521 in ~10 minutes.</Text>
        </View>
        <Button title="Go to home" onPress={() => nav('tab', { tab: 'Home' })} />
      </Screen>
    </>
  );
}

function GenericScreen({ nav, route, toast }) {
  const title = route?.title || 'DETAILS';
  return (
    <>
      <Header title={title} back onBack={() => nav('back')} />
      <Screen>
        {title === 'TAX' ? (
          <Card>
            {['FY 2024–25 Report', 'FY 2023–24 Report'].map((x) => <Row key={x} title={x} right="Download" onPress={() => toast('Downloading...')} />)}
          </Card>
        ) : title === 'ABOUT US' ? (
          <Card>
            <Text style={styles.quote}>“India's first all-in-one finance solution platform made for the aspirational rich.”</Text>
            <Text style={styles.sub}>BlinkMoney is a mock Indian fintech app concept for daily SIPs across Stocks, Gold, and FD with credit against investments.</Text>
          </Card>
        ) : (
          <Card>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.sub}>This is a frontend-only placeholder screen with mocked content.</Text>
          </Card>
        )}
      </Screen>
    </>
  );
}

function SheetScreen({ nav, route }) {
  return (
    <>
      <Header title={route?.title?.toUpperCase() || 'OPTIONS'} back onBack={() => nav('back')} />
      <Screen>
        <Card>{(route?.options || []).map((x) => <Row key={x} title={x} />)}</Card>
      </Screen>
    </>
  );
}

function InfoModal({ message, onClose }) {
  return (
    <Modal transparent visible={!!message} animationType="fade">
      <Pressable style={styles.modalShade} onPress={onClose}>
        <Card style={styles.modalCard}>
          <Text style={styles.cardTitle}>Return assumption</Text>
          <Text style={styles.sub}>{message}</Text>
          <Button title="Got it" onPress={onClose} />
        </Card>
      </Pressable>
    </Modal>
  );
}

export default function App() {
  const [tab, setTab] = useState('Home');
  const [tabHistory, setTabHistory] = useState([]);
  const [stack, setStack] = useState([]);
  const [toastMessage, setToastMessage] = useState('');
  const [homeState, setHomeState] = useState('returning');
  const [saveState, setSaveState] = useState('active');
  const [borrowState, setBorrowState] = useState('eligible');

  const toast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 1800);
  };

  const goBack = () => {
    setStack((s) => s.slice(0, -1));
  };

  const switchTab = (nextTab, record = true) => {
    setTab((currentTab) => {
      if (currentTab === nextTab) return currentTab;
      if (record) {
        setTabHistory((history) => [...history, currentTab]);
      }
      return nextTab;
    });
  };

  const goBackInTabs = () => {
    setTabHistory((history) => {
      if (history.length === 0) return history;
      const previousTab = history[history.length - 1];
      setTab(previousTab);
      return history.slice(0, -1);
    });
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 0) {
        goBack();
        return true;
      }
      if (tabHistory.length > 0) {
        goBackInTabs();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack.length, tabHistory.length]);

  const nav = (name, params = {}) => {
    if (name === 'back') return goBack();
    if (name === 'tab') {
      setStack([]);
      switchTab(params.tab);
      return;
    }
    if (name === 'tax') name = 'placeholder', params = { title: 'TAX' };
    if (name === 'about') name = 'placeholder', params = { title: 'ABOUT US' };
    setStack((s) => [...s, { name, params }]);
  };

  const current = stack[stack.length - 1];
  const main = useMemo(() => {
    if (tab === 'Home') return <Home nav={nav} setTab={switchTab} state={homeState} setState={setHomeState} />;
    if (tab === 'Save') return <Save nav={nav} setTab={switchTab} state={saveState} setState={setSaveState} />;
    if (tab === 'Borrow') return <Borrow nav={nav} state={borrowState} setState={setBorrowState} />;
    return <Rewards nav={nav} toast={toast} />;
  }, [tab, homeState, saveState, borrowState]);

  const routed = current ? {
    profile: <Profile nav={nav} setTab={switchTab} toast={toast} />,
    account: <Account nav={nav} toast={toast} />,
    security: <Security nav={nav} />,
    support: <Support nav={nav} />,
    asset: <AssetDetail nav={nav} route={current.params} toast={toast} />,
    sip1: <SipStep1 nav={nav} />,
    sip2: <SipStep2 nav={nav} route={current.params} />,
    sip3: <SipStep3 nav={nav} />,
    kyc1: <Kyc1 nav={nav} />,
    kyc2: <Kyc2 nav={nav} />,
    kyc3: <Kyc3 nav={nav} />,
    loan1: <Loan1 nav={nav} />,
    loan2: <Loan2 nav={nav} route={current.params} />,
    loanSuccess: <LoanSuccess nav={nav} route={current.params} />,
    placeholder: <GenericScreen nav={nav} route={current.params} toast={toast} />,
    sheet: <SheetScreen nav={nav} route={current.params} />,
    transactions: <GenericScreen nav={nav} route={{ title: 'TRANSACTIONS' }} toast={toast} />,
  }[current.name] : main;

  return (
    <AppShell>
      {routed}
      {!current && <BottomNav tab={tab} setTab={switchTab} />}
      <Toast message={toastMessage} />
    </AppShell>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg, paddingTop: TOP_SAFE },
  screen: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 14, paddingTop: 6, gap: 10 },
  header: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderBottomWidth: 0, backgroundColor: C.bg },
  headerLeft: { width: 128, alignItems: 'flex-start' },
  headerTitle: { flex: 1, textAlign: 'center', color: C.text, fontSize: 16, fontWeight: '700', letterSpacing: 0.6 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  avatarLarge: { width: 84, height: 84, borderRadius: 42 },
  avatarText: { color: C.ink, fontWeight: '800', fontSize: 14 },
  logout: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card },
  logoutIcon: { width: 19, height: 19, resizeMode: 'contain', tintColor: C.ink },
  headerActions: { width: 128, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
  helpButton: { height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.border, backgroundColor: C.elevated, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 11, gap: 6 },
  helpIcon: { width: 18, height: 18, resizeMode: 'contain' },
  helpLabel: { color: C.ink, fontSize: 13, fontWeight: '700' },
  back: { width: 40, height: 40, justifyContent: 'center' },
  backText: { color: C.text, fontSize: 36, lineHeight: 38 },
  card: { backgroundColor: C.card, borderRadius: 14, padding: 13, borderWidth: 1, borderColor: C.border, marginBottom: 10 },
  elevated: { backgroundColor: C.elevated },
  glow: { borderColor: C.accent, shadowColor: C.accent, shadowOpacity: 0.25, shadowRadius: 8, elevation: 5 },
  label: { color: C.muted, fontSize: 11, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.44 },
  amount: { color: C.text, fontWeight: '600', fontVariant: ['tabular-nums'] },
  heroAmount: { fontSize: 30, lineHeight: 36 },
  sectionAmount: { fontSize: 20, lineHeight: 27 },
  sub: { color: C.muted, fontSize: 14, lineHeight: 20, fontWeight: '400' },
  subTiny: { color: C.muted, fontSize: 11, lineHeight: 16 },
  disclaimer: { color: C.muted, fontSize: 11, lineHeight: 16, marginBottom: 10 },
  button: { height: 52, borderRadius: 12, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, marginTop: 10 },
  buttonSecondary: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: C.accent },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: C.ink, fontSize: 16, fontWeight: '600' },
  buttonSecondaryText: { color: C.accent },
  smallButton: { height: 44, width: 126, marginTop: 0 },
  chip: { borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: C.border, marginRight: 8, marginBottom: 8, alignItems: 'center' },
  chipActive: { borderColor: C.accent, backgroundColor: '#EAF4DD' },
  chipText: { color: C.text, fontSize: 14 },
  badge: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  homeGreeting: { marginBottom: 6 },
  greeting: { color: C.text, fontSize: 19, fontWeight: '600' },
  heroTitle: { color: C.text, fontSize: 21, lineHeight: 27, fontWeight: '600', marginBottom: 5 },
  pageTitle: { color: C.text, fontSize: 24, lineHeight: 31, fontWeight: '600', marginBottom: 10 },
  kycTitle: { color: C.accent, fontSize: 36, lineHeight: 42, fontWeight: '600', marginBottom: 8 },
  cardTitle: { color: C.text, fontSize: 16, fontWeight: '700', lineHeight: 22, marginBottom: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, marginBottom: 4 },
  link: { color: C.accent, fontSize: 13, fontWeight: '600' },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  featureCard: { width: '48%', minHeight: 142 },
  featureIcon: { color: C.accent, fontSize: 24, marginBottom: 10 },
  featureTitle: { color: C.text, fontSize: 14, fontWeight: '700', marginBottom: 6 },
  featureDesc: { color: C.muted, fontSize: 12, lineHeight: 17 },
  quote: { color: C.text, fontSize: 17, lineHeight: 25, fontWeight: '600', marginBottom: 8 },
  stats3: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 10 },
  stat: { flex: 1 },
  statLabel: { color: C.muted, fontSize: 11, lineHeight: 14 },
  statValue: { color: C.text, fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'], marginTop: 3 },
  eye: { color: C.accent, fontSize: 12, fontWeight: '700' },
  assetGrid: { flexDirection: 'row', gap: 10 },
  assetHalf: { flex: 1 },
  assetFull: { width: '100%' },
  assetIcon: { color: C.accent, fontSize: 22, marginBottom: 8 },
  positive: { color: C.success, fontSize: 13, fontWeight: '700', marginTop: 4 },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  txIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.elevated, alignItems: 'center', justifyContent: 'center' },
  txTitle: { color: C.text, fontSize: 14, fontWeight: '600' },
  txAmount: { color: C.text, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
  demoSwitch: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  inputShell: { height: 54, borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.elevated, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, marginVertical: 12 },
  rupeePrefix: { color: C.text, fontSize: 22, fontWeight: '600', marginRight: 6 },
  input: { color: C.text, flex: 1, fontSize: 22, fontWeight: '600', fontVariant: ['tabular-nums'] },
  inputSuffix: { color: C.muted, fontSize: 14 },
  calculatorTitle: { color: C.ink, fontSize: 24, fontWeight: '800', marginBottom: 12, marginTop: 4 },
  calcShell: { backgroundColor: C.elevated, padding: 0, overflow: 'hidden' },
  calcResult: { backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.border, paddingVertical: 22, paddingHorizontal: 14, alignItems: 'center' },
  calcLead: { color: C.ink, fontSize: 15, fontWeight: '700', textAlign: 'center', marginBottom: 14 },
  calcAmount: { color: '#35652A', fontSize: 34, lineHeight: 42, fontWeight: '800', fontVariant: ['tabular-nums'], textAlign: 'center' },
  calcSlider: { height: 58, marginHorizontal: 24, marginTop: 18, paddingTop: 14 },
  calcSliderTrack: { height: 8, borderRadius: 4, backgroundColor: '#DDE7D3', overflow: 'hidden' },
  calcSliderFill: { height: 8, borderRadius: 4, backgroundColor: '#96E86D' },
  calcKnob: { position: 'absolute', top: 7, marginLeft: -11, width: 22, height: 22, borderRadius: 11, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 4, elevation: 2 },
  calcRangeLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  calcRangeText: { color: C.muted, fontSize: 11, fontWeight: '600' },
  calcSegment: { marginHorizontal: 20, marginTop: 18, borderRadius: 12, backgroundColor: C.card, flexDirection: 'row', padding: 2 },
  calcSegmentItem: { flex: 1, height: 50, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  calcSegmentActive: { borderColor: '#35652A', backgroundColor: C.card },
  calcSegmentText: { color: C.ink, fontSize: 15, fontWeight: '800' },
  calcYears: { marginHorizontal: 20, marginTop: 16, borderRadius: 12, backgroundColor: C.card, flexDirection: 'row', padding: 2 },
  calcYearItem: { flex: 1, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  calcYearActive: { borderColor: '#35652A', borderWidth: 2 },
  calcYearText: { color: C.ink, fontSize: 14, fontWeight: '800' },
  calcLink: { color: '#35652A', fontSize: 14, fontWeight: '700', textDecorationLine: 'underline', textAlign: 'center', marginTop: 22, marginBottom: 20 },
  ctaRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  actionChips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  skeletonWide: { height: 18, width: '84%', borderRadius: 8, backgroundColor: '#8FA89844', marginBottom: 12 },
  skeletonSmall: { height: 14, width: '42%', borderRadius: 8, backgroundColor: '#8FA89833', marginBottom: 14 },
  skeletonRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  skeletonBlock: { flex: 1, height: 42, borderRadius: 10, backgroundColor: '#8FA89833' },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between' },
  quickItem: { alignItems: 'center', width: '31%' },
  quickCircle: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  quickIcon: { color: C.ink, fontWeight: '800', fontSize: 18 },
  quickLabel: { color: C.text, fontSize: 12, textAlign: 'center' },
  toggle: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, borderColor: C.border, padding: 4, marginBottom: 18 },
  toggleSide: { flex: 1, height: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  toggleActive: { backgroundColor: C.accent },
  toggleText: { color: C.text, fontWeight: '700' },
  bigRupee: { alignItems: 'center', paddingVertical: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  progress: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  progressSeg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.border },
  progressOn: { backgroundColor: C.accent },
  allocRow: { marginBottom: 14 },
  bar: { height: 8, borderRadius: 4, backgroundColor: C.border, overflow: 'hidden', marginTop: 8 },
  barFill: { height: 8, borderRadius: 4 },
  successCenter: { alignItems: 'center', justifyContent: 'center', minHeight: 300 },
  cube: { width: 172, height: 172, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', gap: 8, marginBottom: 22 },
  cubeCell: { width: 76, height: 76, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border },
  cubeText: { color: C.ink, fontSize: 12, fontWeight: '800' },
  successTitle: { color: C.text, fontSize: 28, lineHeight: 34, fontWeight: '600', textAlign: 'center', marginBottom: 8 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 14 },
  centerCard: { alignItems: 'center' },
  lockIcon: { fontSize: 38, marginBottom: 12 },
  center: { alignItems: 'center', marginVertical: 18 },
  stepRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 13 },
  stepBadge: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  stepNum: { color: C.ink, fontWeight: '800', fontSize: 12 },
  stepText: { color: C.muted, fontSize: 14, lineHeight: 20, fontWeight: '400', flex: 1, flexShrink: 1 },
  chartBox: { height: 164, width: '100%', marginBottom: 12 },
  sliderTrack: { height: 8, borderRadius: 4, backgroundColor: C.border, overflow: 'hidden', marginVertical: 12 },
  sliderFill: { height: 8, borderRadius: 4, backgroundColor: C.accent },
  rewardHero: { alignItems: 'center', paddingTop: 18 },
  giftCircle: { width: 58, height: 58, borderRadius: 29, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  gift: { fontSize: 24 },
  code: { color: C.text, fontSize: 28, fontWeight: '700', letterSpacing: 1 },
  copy: { color: C.accent, fontWeight: '700' },
  leaderRow: { paddingVertical: 10, paddingHorizontal: 10, borderRadius: 10 },
  leaderYou: { borderWidth: 1, borderColor: C.accent, backgroundColor: '#EAF4DD' },
  profileTop: { alignItems: 'center', marginVertical: 12 },
  profileName: { color: C.text, fontSize: 18, fontWeight: '600' },
  profileRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.border },
  rowTitle: { color: C.text, fontSize: 14 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '55%', justifyContent: 'flex-end' },
  rowRightText: { color: C.muted, fontSize: 13, textAlign: 'right' },
  chev: { color: C.muted, fontSize: 22 },
  footerText: { color: C.muted, fontSize: 11, lineHeight: 18, textAlign: 'center', marginVertical: 20 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border, gap: 12 },
  faqItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  dobRow: { flexDirection: 'row', gap: 10 },
  field: { height: 54, borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.elevated, color: C.text, paddingHorizontal: 14, fontSize: 16, marginTop: 12 },
  warn: { color: C.muted, fontSize: 12, marginTop: 12 },
  fullCenter: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
  spinner: { width: 62, height: 62, borderRadius: 31, borderWidth: 5, borderColor: C.border, borderTopColor: C.accent, marginBottom: 20 },
  checkCircle: { width: 92, height: 92, borderRadius: 46, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  check: { color: C.ink, fontSize: 48, fontWeight: '900' },
  checkRow: { flexDirection: 'row', gap: 12, alignItems: 'center', marginVertical: 12 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 1, borderColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: C.accent },
  checkboxText: { color: C.ink, fontWeight: '900' },
  bottomNav: { position: 'absolute', left: 0, right: 0, bottom: 0, height: NAV_HEIGHT + BOTTOM_SAFE, paddingBottom: BOTTOM_SAFE, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.border, flexDirection: 'row' },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { width: 24, height: 24, resizeMode: 'contain', marginBottom: 3 },
  navText: { color: C.muted, fontSize: 11, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.44 },
  toast: { position: 'absolute', left: 24, right: 24, bottom: 82, backgroundColor: C.elevated, borderColor: C.accent, borderWidth: 1, borderRadius: 12, padding: 14 },
  toastText: { color: C.text, textAlign: 'center', fontWeight: '600' },
  modalShade: { flex: 1, backgroundColor: '#00000099', alignItems: 'center', justifyContent: 'center', padding: 22 },
  modalCard: { width: '100%' },
});
