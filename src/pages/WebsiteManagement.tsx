import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Banknote,
  CircleDollarSign,
  CreditCard,
  FileText,
  Globe,
  Image,
  Languages,
  Link2,
  Megaphone,
  Palette,
  Plus,
  Power,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
  Trophy,
  UserRound,
  WalletCards,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import {
  deleteGiftTier,
  loadWebsiteManagement,
  saveGateway,
  saveGiftTier,
  savePayGroup,
  saveWebsiteSettings,
  type Banner,
  type Gateway,
  type GiftTier,
  type PayGroup,
  type PaymentMode,
  type SiteStatus,
  type WebsiteSettings,
} from '../services/website-management';

type Workspace = 'website' | 'payments';
type SettingKey =
  | 'website'
  | 'bank'
  | 'banners'
  | 'category-banners'
  | 'activity-banners'
  | 'commission'
  | 'invite-bonus'
  | 'wallet'
  | 'welcome-message'
  | 'web-message'
  | 'localization'
  | 'colors'
  | 'ranking'
  | 'first-deposit'
  | 'reset-wallet';

const fieldClass =
  'mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:ring-2 focus:ring-moss/30';

const settings: Array<{
  key: SettingKey;
  label: string;
  description: string;
  icon: typeof Globe;
}> = [
  { key: 'website', label: 'Website setting', description: 'Homepage and availability', icon: Globe },
  { key: 'bank', label: 'Modify bank', description: 'Settlement account details', icon: Banknote },
  { key: 'banners', label: 'Banner update', description: 'Homepage promotions', icon: Image },
  { key: 'category-banners', label: 'Category banners', description: 'Category page artwork', icon: Image },
  { key: 'activity-banners', label: 'Activity banners', description: 'Campaign placements', icon: Megaphone },
  { key: 'commission', label: 'Commission setting', description: 'Platform fee rules', icon: CircleDollarSign },
  { key: 'invite-bonus', label: 'Invite bonus', description: 'Referral reward rules', icon: UserRound },
  { key: 'wallet', label: 'Manage user wallet', description: 'Manual wallet adjustment', icon: WalletCards },
  { key: 'welcome-message', label: 'Welcome message', description: 'New-user greeting', icon: FileText },
  { key: 'web-message', label: 'Site web message', description: 'Global announcement', icon: Megaphone },
  { key: 'localization', label: 'Currency & language', description: 'Regional defaults', icon: Languages },
  { key: 'colors', label: 'Web colors', description: 'Public-site palette', icon: Palette },
  { key: 'ranking', label: 'User ranking', description: 'Membership tiers', icon: Trophy },
  { key: 'first-deposit', label: 'First deposit', description: 'Welcome deposit offer', icon: CreditCard },
  { key: 'reset-wallet', label: 'Reset user wallet', description: 'Clear a wallet balance', icon: ShieldCheck },
];

const initialBanners: Banner[] = [
  { id: 1, title: 'Welcome bonus', placement: 'Homepage hero', status: 'Published' },
  { id: 2, title: 'VIP cashback', placement: 'Dashboard rail', status: 'Published' },
  { id: 3, title: 'Festival campaign', placement: 'Promotion page', status: 'Paused' },
];

const initialGroups: PayGroup[] = [
  { id: 1, name: 'UPI', systemName: 'UPI', scope: '100|200|500|1000|2000', maxBonus: 5 },
  { id: 11, name: 'USDT', systemName: 'USDT', scope: '10|20|50|100|200', maxBonus: 3 },
];

const initialGateways: Gateway[] = [
  {
    id: 1,
    payTypeId: 3001,
    name: 'UPI-INR',
    systemName: 'IND01',
    minPrice: 100,
    maxPrice: 200000,
    scope: '100|200|500|1000|2000',
    sendUrl: '/pay/inr-deposit',
    bonus: 0,
    mode: 'deposit',
  },
  {
    id: 2,
    payTypeId: 3001,
    name: 'GooglePay-UPI',
    systemName: 'IND02',
    minPrice: 100,
    maxPrice: 200000,
    scope: '100|500|1000|5000',
    sendUrl: '/pay/inr-deposit',
    bonus: 1,
    mode: 'deposit',
  },
  {
    id: 3,
    payTypeId: 3011,
    name: 'USDT-TRC20',
    systemName: 'USDT01',
    minPrice: 10,
    maxPrice: 100000,
    scope: '10|25|50|100',
    sendUrl: '/pay/usdt',
    bonus: 2,
    mode: 'deposit',
  },
  {
    id: 4,
    payTypeId: 4001,
    name: 'Bank transfer',
    systemName: 'BANK01',
    minPrice: 500,
    maxPrice: 100000,
    scope: '500|1000|5000|10000',
    sendUrl: '/withdraw/bank',
    bonus: 0,
    mode: 'withdrawal',
  },
];

const initialGiftTiers: GiftTier[] = [
  { id: 1, deposit: 500, gift: 15 },
  { id: 2, deposit: 1000, gift: 40 },
  { id: 3, deposit: 5000, gift: 250 },
];

export default function WebsiteManagement() {
  const [workspace, setWorkspace] = useState<Workspace>('payments');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('deposit');
  const [activeSetting, setActiveSetting] = useState<SettingKey>('website');
  const [siteStatus, setSiteStatus] = useState<SiteStatus>('Live');
  const [heroTitle, setHeroTitle] = useState('Play smarter with MyApp');
  const [heroSubtitle, setHeroSubtitle] = useState(
    'Games, rewards, and wallet flows managed from one secure dashboard.',
  );
  const [banners, setBanners] = useState(initialBanners);
  const [groups, setGroups] = useState(initialGroups);
  const [gateways, setGateways] = useState(initialGateways);
  const [giftTiers, setGiftTiers] = useState(initialGiftTiers);
  const [selectedGatewayId, setSelectedGatewayId] = useState(1);
  const [gatewayFilter, setGatewayFilter] = useState('all');
  const [region, setRegion] = useState('India');
  const [configuration, setConfiguration] = useState<Record<string, Record<string, string>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState('Loading website and payment settings from Supabase...');

  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const data = await loadWebsiteManagement();
        if (cancelled) return;

        setSiteStatus(data.website.siteStatus);
        setHeroTitle(data.website.heroTitle);
        setHeroSubtitle(data.website.heroSubtitle);
        setRegion(data.website.region);
        setBanners(data.website.banners);
        setConfiguration(data.website.configuration);
        setGroups(data.groups);
        setGateways(data.gateways);
        setGiftTiers(data.giftTiers);
        const firstDepositGateway = data.gateways.find((gateway) => gateway.mode === 'deposit');
        if (firstDepositGateway) setSelectedGatewayId(firstDepositGateway.id);
        setNotice('Settings loaded from Supabase. Changes now persist across reloads.');
      } catch (error) {
        if (cancelled) return;
        setNotice(`Could not load Supabase settings: ${getErrorMessage(error)}`);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  const publishedBannerCount = useMemo(
    () => banners.filter((banner) => banner.status === 'Published').length,
    [banners],
  );

  const filteredGateways = useMemo(
    () =>
      gateways.filter(
        (gateway) =>
          gateway.mode === paymentMode &&
          (gatewayFilter === 'all' || gateway.payTypeId === Number(gatewayFilter)),
      ),
    [gatewayFilter, gateways, paymentMode],
  );

  const selectedGateway =
    filteredGateways.find((gateway) => gateway.id === selectedGatewayId) ??
    filteredGateways[0];

  function getWebsiteSettings(
    overrides: Partial<WebsiteSettings> = {},
  ): WebsiteSettings {
    return {
      siteStatus,
      heroTitle,
      heroSubtitle,
      region,
      banners,
      configuration,
      ...overrides,
    };
  }

  async function persistWebsite(
    overrides: Partial<WebsiteSettings>,
    successMessage: string,
  ) {
    setIsSaving(true);
    try {
      await saveWebsiteSettings(getWebsiteSettings(overrides));
      setNotice(successMessage);
    } catch (error) {
      setNotice(`Save failed: ${getErrorMessage(error)}`);
    } finally {
      setIsSaving(false);
    }
  }

  async function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await persistWebsite(
      { heroTitle, heroSubtitle },
      'Homepage content saved to Supabase.',
    );
  }

  async function toggleSiteStatus() {
    const next = siteStatus === 'Live' ? 'Maintenance' : 'Live';
    setSiteStatus(next);
    await persistWebsite(
      { siteStatus: next },
      `Website switched to ${next.toLowerCase()} mode.`,
    );
  }

  async function addBanner() {
    const nextId = Math.max(0, ...banners.map((banner) => banner.id)) + 1;
    const nextBanners: Banner[] = [
      {
        id: nextId,
        title: `Campaign banner ${nextId}`,
        placement: activeSetting === 'category-banners' ? 'Category page' : 'Homepage hero',
        status: 'Paused',
      },
      ...banners,
    ];
    setBanners(nextBanners);
    await persistWebsite({ banners: nextBanners }, 'New banner draft saved.');
  }

  async function toggleBanner(id: number) {
    const nextBanners: Banner[] = banners.map((banner) =>
      banner.id === id
        ? { ...banner, status: banner.status === 'Published' ? 'Paused' : 'Published' }
        : banner,
    );
    setBanners(nextBanners);
    await persistWebsite({ banners: nextBanners }, 'Banner publishing status saved.');
  }

  function addGroup() {
    const nextId = Math.max(0, ...groups.map((group) => group.id)) + 1;
    setGroups((current) => [
      ...current,
      {
        id: nextId,
        name: `Pay group ${nextId}`,
        systemName: `GROUP${nextId}`,
        scope: '100|500|1000',
        maxBonus: 0,
      },
    ]);
    setNotice(`Payment group ${nextId} draft added. Select Save to persist it.`);
  }

  function updateGroup(id: number, field: keyof PayGroup, value: string | number) {
    setGroups((current) =>
      current.map((group) => (group.id === id ? { ...group, [field]: value } : group)),
    );
  }

  async function persistGroup(group: PayGroup) {
    setIsSaving(true);
    try {
      await savePayGroup(group);
      setNotice(`${group.name} group saved to Supabase.`);
    } catch (error) {
      setNotice(`Save failed: ${getErrorMessage(error)}`);
    } finally {
      setIsSaving(false);
    }
  }

  function addGateway() {
    const nextId = Math.max(0, ...gateways.map((gateway) => gateway.id)) + 1;
    const nextGateway: Gateway = {
      id: nextId,
      payTypeId: paymentMode === 'deposit' ? 3001 : 4001,
      name: paymentMode === 'deposit' ? `New deposit ${nextId}` : `New withdrawal ${nextId}`,
      systemName: `METHOD${nextId}`,
      minPrice: 100,
      maxPrice: 100000,
      scope: '100|500|1000',
      sendUrl: paymentMode === 'deposit' ? '/pay/new' : '/withdraw/new',
      bonus: 0,
      mode: paymentMode,
    };

    setGateways((current) => [...current, nextGateway]);
    setSelectedGatewayId(nextId);
    setGatewayFilter('all');
    setNotice(`${paymentMode === 'deposit' ? 'Deposit' : 'Withdrawal'} gateway draft added. Select Save gateway to persist it.`);
  }

  function updateGateway(field: keyof Gateway, value: string | number) {
    if (!selectedGateway) return;
    setGateways((current) =>
      current.map((gateway) =>
        gateway.id === selectedGateway.id ? { ...gateway, [field]: value } : gateway,
      ),
    );
  }

  async function persistGateway(gateway: Gateway) {
    setIsSaving(true);
    try {
      await saveGateway(gateway);
      setNotice(`${gateway.name} gateway saved to Supabase.`);
    } catch (error) {
      setNotice(`Save failed: ${getErrorMessage(error)}`);
    } finally {
      setIsSaving(false);
    }
  }

  function switchPaymentMode(mode: PaymentMode) {
    setPaymentMode(mode);
    setGatewayFilter('all');
    const firstGateway = gateways.find((gateway) => gateway.mode === mode);
    if (firstGateway) setSelectedGatewayId(firstGateway.id);
    setNotice(`${mode === 'deposit' ? 'Deposit' : 'Withdrawal'} management opened.`);
  }

  async function addGiftTier() {
    const nextId = Math.max(0, ...giftTiers.map((tier) => tier.id)) + 1;
    const nextTier = { id: nextId, deposit: 10000, gift: 500 };
    setGiftTiers((current) => [...current, nextTier]);
    setIsSaving(true);
    try {
      await saveGiftTier(nextTier);
      setNotice('Deposit reward tier saved.');
    } catch (error) {
      setNotice(`Save failed: ${getErrorMessage(error)}`);
    } finally {
      setIsSaving(false);
    }
  }

  async function removeGiftTier(id: number) {
    setIsSaving(true);
    try {
      await deleteGiftTier(id);
      setGiftTiers((current) => current.filter((tier) => tier.id !== id));
      setNotice('Deposit reward tier removed.');
    } catch (error) {
      setNotice(`Delete failed: ${getErrorMessage(error)}`);
    } finally {
      setIsSaving(false);
    }
  }

  async function persistConfiguration(
    section: SettingKey,
    values: Record<string, string>,
    message: string,
  ) {
    const nextConfiguration = { ...configuration, [section]: values };
    setConfiguration(nextConfiguration);
    await persistWebsite({ configuration: nextConfiguration }, message);
  }

  function configuredValue(section: SettingKey, label: string, fallback: string) {
    return configuration[section]?.[fieldName(label)] ?? fallback;
  }

  async function handleRegionChange(nextRegion: string) {
    setRegion(nextRegion);
    await persistWebsite(
      { region: nextRegion },
      `Payment region changed to ${nextRegion}.`,
    );
  }

  function renderBannerManager(title: string, description: string) {
    return (
      <div>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink">{title}</h2>
            <p className="text-sm text-zinc-500">{description}</p>
          </div>
          <Button type="button" variant="ghost" onClick={addBanner}>
            <Plus className="size-4" />
            Add banner
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Banner</th>
                <th className="px-5 py-3 font-semibold">Placement</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {banners.map((banner) => (
                <tr key={banner.id}>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{banner.title}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-600">{banner.placement}</td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        banner.status === 'Published'
                          ? 'bg-moss/10 text-moss'
                          : 'bg-zinc-100 text-zinc-600'
                      }`}
                    >
                      {banner.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <Button type="button" variant="ghost" onClick={() => toggleBanner(banner.id)}>
                      {banner.status === 'Published' ? 'Pause' : 'Publish'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function renderWebsitePanel() {
    if (activeSetting === 'website') {
      return (
        <div className="p-5">
          <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ink">Website setting</h2>
              <p className="text-sm text-zinc-500">Homepage content and public availability.</p>
            </div>
            <Button
              type="button"
              variant={siteStatus === 'Live' ? 'danger' : 'primary'}
              onClick={toggleSiteStatus}
            >
              <Power className="size-4" />
              {siteStatus === 'Live' ? 'Enable maintenance' : 'Go live'}
            </Button>
          </div>
          <form className="mt-5 grid gap-4" onSubmit={saveContent}>
            <label>
              <span className="text-sm font-medium text-zinc-700">Homepage title</span>
              <input
                className={fieldClass}
                value={heroTitle}
                onChange={(event) => setHeroTitle(event.target.value)}
              />
            </label>
            <label>
              <span className="text-sm font-medium text-zinc-700">Homepage subtitle</span>
              <textarea
                className={`${fieldClass} resize-none`}
                rows={4}
                value={heroSubtitle}
                onChange={(event) => setHeroSubtitle(event.target.value)}
              />
            </label>
            <div className="rounded-lg border border-line bg-paper p-4">
              <p className="font-semibold text-ink">{heroTitle}</p>
              <p className="mt-1 text-sm leading-6 text-zinc-600">{heroSubtitle}</p>
            </div>
            <div className="flex justify-end">
              <Button type="submit">
                <Save className="size-4" />
                Save website
              </Button>
            </div>
          </form>
        </div>
      );
    }

    if (['banners', 'category-banners', 'activity-banners'].includes(activeSetting)) {
      const current = settings.find((setting) => setting.key === activeSetting)!;
      return renderBannerManager(current.label, current.description);
    }

    if (activeSetting === 'bank') {
      return (
        <SettingsForm
          title="Modify bank"
          description="Settlement details displayed for manual bank transfers."
          fields={[
            ['Account holder', configuredValue('bank', 'Account holder', 'MyApp Operations')],
            ['Bank name', configuredValue('bank', 'Bank name', 'HDFC Bank')],
            ['Account number', configuredValue('bank', 'Account number', '•••• •••• 4201')],
            ['IFSC / routing code', configuredValue('bank', 'IFSC / routing code', 'HDFC0001234')],
            ['UPI ID', configuredValue('bank', 'UPI ID', 'payments@upi')],
          ]}
          onSave={(values) => persistConfiguration('bank', values, 'Bank settlement details saved to Supabase.')}
        />
      );
    }

    if (activeSetting === 'localization') {
      return (
        <div className="p-5">
          <PanelHeading title="Currency & language" description="Regional defaults for the public website." />
          <form
            className="mt-5 grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              void persistConfiguration(
                'localization',
                getFormValues(event.currentTarget),
                'Currency and language settings saved to Supabase.',
              );
            }}
          >
            <SelectField label="Default currency" options={['INR', 'USD', 'USDT']} defaultValue={configuredValue('localization', 'Default currency', 'INR')} />
            <SelectField label="Default language" options={['English', 'Hindi', 'Bengali']} defaultValue={configuredValue('localization', 'Default language', 'English')} />
            <SelectField label="Timezone" options={['Asia/Kolkata', 'UTC', 'Asia/Dubai']} defaultValue={configuredValue('localization', 'Timezone', 'Asia/Kolkata')} />
            <SelectField label="Number format" options={['1,00,000.00', '100,000.00']} defaultValue={configuredValue('localization', 'Number format', '1,00,000.00')} />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit"><Save className="size-4" />Save localization</Button>
            </div>
          </form>
        </div>
      );
    }

    if (activeSetting === 'colors') {
      return (
        <div className="p-5">
          <PanelHeading title="Web colors" description="Core colors used by the public website." />
          <form
            className="mt-5 grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              void persistConfiguration(
                'colors',
                getFormValues(event.currentTarget),
                'Public website colors saved to Supabase.',
              );
            }}
          >
            {[
              ['Primary color', '#2f6f4e'],
              ['Accent color', '#d95f45'],
              ['Text color', '#18181b'],
              ['Page background', '#f7f7f4'],
            ].map(([label, color]) => (
              <label key={label} className="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
                <span className="text-sm font-medium text-zinc-700">{label}</span>
                <input
                  type="color"
                  name={fieldName(label)}
                  defaultValue={configuredValue('colors', label, color)}
                  className="h-10 w-14 cursor-pointer rounded border-0 bg-transparent"
                />
              </label>
            ))}
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit"><Save className="size-4" />Save colors</Button>
            </div>
          </form>
        </div>
      );
    }

    if (activeSetting === 'wallet' || activeSetting === 'reset-wallet') {
      const reset = activeSetting === 'reset-wallet';
      return (
        <div className="p-5">
          <PanelHeading
            title={reset ? 'Reset user wallet' : 'Manage user wallet'}
            description={
              reset
                ? 'Reset a wallet only after confirming the customer and audit reason.'
                : 'Apply a manual credit or debit with an audit note.'
            }
          />
          <form
            className="mt-5 grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              setNotice(reset ? 'Wallet reset request recorded for review.' : 'Wallet adjustment recorded.');
            }}
          >
            <TextField label="User ID or email" placeholder="user@example.com" />
            {!reset ? <TextField label="Amount" placeholder="0.00" type="number" /> : null}
            {!reset ? <SelectField label="Adjustment" options={['Credit wallet', 'Debit wallet']} /> : null}
            <TextField label="Audit reason" placeholder="Enter a required reason" />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant={reset ? 'danger' : 'primary'}>
                {reset ? <ShieldCheck className="size-4" /> : <Save className="size-4" />}
                {reset ? 'Submit reset request' : 'Apply adjustment'}
              </Button>
            </div>
          </form>
        </div>
      );
    }

    if (activeSetting === 'welcome-message' || activeSetting === 'web-message') {
      const welcome = activeSetting === 'welcome-message';
      return (
        <div className="p-5">
          <PanelHeading
            title={welcome ? 'Site welcome message' : 'Site web message'}
            description={welcome ? 'Greeting shown after account creation.' : 'Announcement displayed across the public website.'}
          />
          <form
            className="mt-5 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void persistConfiguration(
                welcome ? 'welcome-message' : 'web-message',
                getFormValues(event.currentTarget),
                `${welcome ? 'Welcome' : 'Website'} message saved to Supabase.`,
              );
            }}
          >
            <TextField
              label="Message title"
              defaultValue={configuredValue(
                welcome ? 'welcome-message' : 'web-message',
                'Message title',
                welcome ? 'Welcome to MyApp' : 'Scheduled maintenance',
              )}
            />
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Message</span>
              <textarea
                rows={5}
                name={fieldName('Message')}
                defaultValue={configuredValue(
                  welcome ? 'welcome-message' : 'web-message',
                  'Message',
                  welcome
                    ? 'Your account is ready. Explore the latest games and rewards.'
                    : 'Services are operating normally.',
                )}
                className={`${fieldClass} resize-none`}
              />
            </label>
            <label className="flex items-center gap-3 text-sm font-medium text-zinc-700">
              <input
                type="checkbox"
                name={fieldName('Message enabled')}
                value="true"
                defaultChecked={
                  configuredValue(
                    welcome ? 'welcome-message' : 'web-message',
                    'Message enabled',
                    'true',
                  ).toLowerCase() !== 'false'
                }
                className="size-4 accent-moss"
              />
              Message enabled
            </label>
            <div className="flex justify-end">
              <Button type="submit"><Save className="size-4" />Save message</Button>
            </div>
          </form>
        </div>
      );
    }

    if (activeSetting === 'ranking') {
      return (
        <div>
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <PanelHeading title="User ranking" description="Membership levels and turnover requirements." />
            <Button type="button" variant="ghost" onClick={() => setNotice('New ranking tier added.')}>
              <Plus className="size-4" />Add tier
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
                <tr><th className="px-5 py-3">Tier</th><th className="px-5 py-3">Turnover</th><th className="px-5 py-3">Cashback</th><th className="px-5 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[['Bronze', '₹0', '0.5%'], ['Silver', '₹50,000', '1%'], ['Gold', '₹2,00,000', '1.5%']].map((row) => (
                  <tr key={row[0]}><td className="px-5 py-4 font-semibold">{row[0]}</td><td className="px-5 py-4">{row[1]}</td><td className="px-5 py-4">{row[2]}</td><td className="px-5 py-4 text-moss">Active</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    const current = settings.find((setting) => setting.key === activeSetting)!;
    const isCommission = activeSetting === 'commission';
    const isInvite = activeSetting === 'invite-bonus';
    return (
      <SettingsForm
        title={current.label}
        description={current.description}
        fields={
          isCommission
            ? [['Deposit commission (%)', '1.5'], ['Withdrawal commission (%)', '2'], ['Minimum fee', '10'], ['Maximum fee', '500']]
            : isInvite
              ? [['Referrer bonus', '100'], ['New user bonus', '50'], ['Required first deposit', '500'], ['Reward expiry (days)', '30']]
              : [['First deposit bonus (%)', '10'], ['Maximum bonus', '1000'], ['Minimum deposit', '500'], ['Turnover multiplier', '3']]
        }
        numeric
        onSave={(values) => persistConfiguration(activeSetting, values, `${current.label} saved to Supabase.`)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase text-moss">Website operations</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Website Management</h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-600">
            Manage public-site content, regional payment methods, rewards, and customer-facing settings.
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-line bg-white p-1">
          <button
            type="button"
            onClick={() => setWorkspace('website')}
            className={`focus-ring rounded-md px-4 py-2 text-sm font-semibold ${workspace === 'website' ? 'bg-ink text-white' : 'text-zinc-600 hover:bg-zinc-50'}`}
          >
            Website settings
          </button>
          <button
            type="button"
            onClick={() => setWorkspace('payments')}
            className={`focus-ring rounded-md px-4 py-2 text-sm font-semibold ${workspace === 'payments' ? 'bg-ink text-white' : 'text-zinc-600 hover:bg-zinc-50'}`}
          >
            Payment settings
          </button>
        </div>
      </div>

      <div role="status" className="flex items-center justify-between gap-4 rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium text-zinc-700">
        <span>{notice}</span>
        {isLoading || isSaving ? (
          <span className="shrink-0 rounded-full bg-moss/10 px-2.5 py-1 text-xs font-semibold text-moss">
            {isLoading ? 'Loading' : 'Saving'}
          </span>
        ) : null}
      </div>

      {workspace === 'website' ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Site status', value: siteStatus, detail: 'Public availability', icon: Globe },
              { label: 'Active banners', value: publishedBannerCount, detail: 'Published placements', icon: Image },
              { label: 'Settings areas', value: settings.length, detail: 'Operational controls', icon: Settings2 },
              { label: 'Default region', value: region, detail: 'Currency and language', icon: Languages },
            ].map((metric) => {
              const Icon = metric.icon;
              return (
                <Card key={metric.label} className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-zinc-500">{metric.label}</p>
                      <p className="mt-2 text-2xl font-bold text-ink">{metric.value}</p>
                    </div>
                    <div className="grid size-11 place-items-center rounded-lg bg-moss/10 text-moss">
                      <Icon className="size-5" />
                    </div>
                  </div>
                  <p className="mt-4 text-sm font-medium text-zinc-600">{metric.detail}</p>
                </Card>
              );
            })}
          </div>

          <div className="grid gap-6 xl:grid-cols-[290px_minmax(0,1fr)]">
            <Card className="h-fit overflow-hidden">
              <div className="border-b border-line px-4 py-3">
                <p className="font-semibold text-ink">Web settings</p>
                <p className="text-xs text-zinc-500">Choose a settings area</p>
              </div>
              <nav className="max-h-[620px] overflow-y-auto p-2" aria-label="Website settings">
                {settings.map((setting) => {
                  const Icon = setting.icon;
                  return (
                    <button
                      key={setting.key}
                      type="button"
                      onClick={() => setActiveSetting(setting.key)}
                      className={`focus-ring flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left ${
                        activeSetting === setting.key ? 'bg-moss/10 text-moss' : 'text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{setting.label}</span>
                        <span className="block truncate text-xs text-zinc-500">{setting.description}</span>
                      </span>
                    </button>
                  );
                })}
              </nav>
            </Card>
            <Card className="min-w-0 overflow-hidden">{renderWebsitePanel()}</Card>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="flex flex-col gap-4 border-b border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-ink">Payment settings</h2>
                <p className="text-sm text-zinc-500">Configure regions, pay groups, gateways, limits, and rewards.</p>
              </div>
              <label className="flex items-center gap-3">
                <span className="text-sm font-medium text-zinc-600">Region</span>
                <select
                  aria-label="Payment region"
                  value={region}
                  disabled={isLoading || isSaving}
                  onChange={(event) => void handleRegionChange(event.target.value)}
                  className="focus-ring rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold"
                >
                  <option>India</option>
                  <option>United Arab Emirates</option>
                  <option>Global</option>
                </select>
              </label>
            </div>
            <div className="flex gap-1 overflow-x-auto px-5 pt-3">
              {(['deposit', 'withdrawal'] as PaymentMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => switchPaymentMode(mode)}
                  className={`focus-ring border-b-2 px-4 py-3 text-sm font-semibold capitalize ${
                    paymentMode === mode ? 'border-moss text-moss' : 'border-transparent text-zinc-500 hover:text-ink'
                  }`}
                >
                  {mode} management
                </button>
              ))}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-ink">Pay type names (groups)</h2>
                <p className="text-sm text-zinc-500">Customer-facing payment categories and bonus limits.</p>
              </div>
              <Button type="button" variant="ghost" onClick={addGroup}>
                <Plus className="size-4" />Add group
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-[760px] w-full text-left text-sm">
                <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
                  <tr>
                    <th className="px-5 py-3">Pay ID</th>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">System name</th>
                    <th className="px-5 py-3">Scope</th>
                    <th className="px-5 py-3">Max bonus</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {groups.map((group) => (
                    <tr key={group.id}>
                      <td className="px-5 py-3 font-semibold text-moss">{group.id}</td>
                      <td className="px-5 py-3">
                        <input aria-label={`Group ${group.id} name`} value={group.name} onChange={(event) => updateGroup(group.id, 'name', event.target.value)} className="w-28 rounded border border-transparent bg-transparent px-2 py-1.5 font-semibold hover:border-line focus:border-line focus:outline-none" />
                      </td>
                      <td className="px-5 py-3">
                        <input aria-label={`Group ${group.id} system name`} value={group.systemName} onChange={(event) => updateGroup(group.id, 'systemName', event.target.value)} className="w-28 rounded border border-transparent bg-transparent px-2 py-1.5 hover:border-line focus:border-line focus:outline-none" />
                      </td>
                      <td className="px-5 py-3">
                        <input aria-label={`Group ${group.id} scope`} value={group.scope} onChange={(event) => updateGroup(group.id, 'scope', event.target.value)} className="w-52 rounded border border-transparent bg-transparent px-2 py-1.5 hover:border-line focus:border-line focus:outline-none" />
                      </td>
                      <td className="px-5 py-3">
                        <input aria-label={`Group ${group.id} max bonus`} type="number" min="0" value={group.maxBonus} onChange={(event) => updateGroup(group.id, 'maxBonus', Number(event.target.value))} className="w-20 rounded border border-line px-2 py-1.5" />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button type="button" variant="ghost" disabled={isSaving} onClick={() => void persistGroup(group)}>Save</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <Card className="min-w-0 overflow-hidden">
              <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-ink">
                    {paymentMode === 'deposit' ? 'Payment gateways' : 'Withdrawal channels'}
                  </h2>
                  <p className="text-sm text-zinc-500">Select a method, then update its routing and transaction limits.</p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    aria-label="Filter payment gateways"
                    value={gatewayFilter}
                    onChange={(event) => setGatewayFilter(event.target.value)}
                    className="focus-ring rounded-lg border border-line bg-white px-3 py-2 text-sm"
                  >
                    <option value="all">Show all pay types</option>
                    {groups.map((group) => <option key={group.id} value={paymentMode === 'deposit' ? 3000 + group.id : 4000 + group.id}>{group.name}</option>)}
                  </select>
                  <Button type="button" onClick={addGateway}><Plus className="size-4" />Add gateway</Button>
                </div>
              </div>

              <div className="border-b border-line bg-zinc-50 px-5 py-3">
                <div className="flex gap-2 overflow-x-auto">
                  {filteredGateways.map((gateway) => (
                    <button
                      key={gateway.id}
                      type="button"
                      onClick={() => setSelectedGatewayId(gateway.id)}
                      className={`focus-ring whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-semibold ${
                        selectedGateway?.id === gateway.id ? 'border-moss bg-moss/10 text-moss' : 'border-line bg-white text-zinc-600'
                      }`}
                    >
                      {gateway.name}
                    </button>
                  ))}
                  {filteredGateways.length === 0 ? <p className="py-2 text-sm text-zinc-500">No gateways match this filter.</p> : null}
                </div>
              </div>

              {selectedGateway ? (
                <form
                  className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void persistGateway(selectedGateway);
                  }}
                >
                  <GatewayField label="Pay ID" type="number" value={selectedGateway.id} disabled />
                  <GatewayField label="Pay type ID" type="number" value={selectedGateway.payTypeId} onChange={(value) => updateGateway('payTypeId', Number(value))} />
                  <GatewayField label="Pay name" value={selectedGateway.name} onChange={(value) => updateGateway('name', value)} />
                  <GatewayField label="Pay system name" value={selectedGateway.systemName} onChange={(value) => updateGateway('systemName', value)} />
                  <GatewayField label="Minimum price" type="number" value={selectedGateway.minPrice} onChange={(value) => updateGateway('minPrice', Number(value))} />
                  <GatewayField label="Maximum price" type="number" value={selectedGateway.maxPrice} onChange={(value) => updateGateway('maxPrice', Number(value))} />
                  <GatewayField label="Amount scope" value={selectedGateway.scope} onChange={(value) => updateGateway('scope', value)} />
                  <GatewayField label="Send URL" value={selectedGateway.sendUrl} onChange={(value) => updateGateway('sendUrl', value)} />
                  <GatewayField label="Bonus %" type="number" value={selectedGateway.bonus} onChange={(value) => updateGateway('bonus', Number(value))} />
                  <div className="flex items-end sm:col-span-2 xl:col-span-3 xl:justify-end">
                    <Button type="submit" disabled={isSaving}><Save className="size-4" />Save gateway</Button>
                  </div>
                </form>
              ) : null}

              {paymentMode === 'deposit' ? (
                <div className="border-t border-line">
                  <div className="flex items-center justify-between gap-3 px-5 py-4">
                    <div>
                      <h3 className="font-semibold text-ink">Deposit / gift chart</h3>
                      <p className="text-sm text-zinc-500">Fixed rewards by deposit amount.</p>
                    </div>
                    <Button type="button" variant="ghost" onClick={addGiftTier}><Plus className="size-4" />Add tier</Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="bg-zinc-50 text-xs uppercase text-zinc-500"><tr><th className="px-5 py-3">Deposit amount</th><th className="px-5 py-3">Gift amount</th><th className="px-5 py-3 text-right">Action</th></tr></thead>
                      <tbody className="divide-y divide-line">
                        {giftTiers.map((tier) => (
                          <tr key={tier.id}>
                            <td className="px-5 py-3">₹{tier.deposit.toLocaleString('en-IN')}</td>
                            <td className="px-5 py-3 font-semibold text-moss">₹{tier.gift.toLocaleString('en-IN')}</td>
                            <td className="px-5 py-3 text-right">
                              <button type="button" title="Delete reward tier" disabled={isSaving} onClick={() => void removeGiftTier(tier.id)} className="focus-ring rounded-md p-2 text-coral hover:bg-coral/10 disabled:cursor-not-allowed disabled:opacity-50">
                                <Trash2 className="size-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </Card>

            <Card className="h-fit overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <div className="flex items-center gap-2">
                  <Link2 className="size-4 text-moss" />
                  <h2 className="text-lg font-semibold text-ink">Current payment links</h2>
                </div>
                <p className="mt-1 text-sm text-zinc-500">Active routes for {region}.</p>
              </div>
              <div className="space-y-3 p-4">
                {gateways.filter((gateway) => gateway.mode === paymentMode).map((gateway) => (
                  <button
                    type="button"
                    key={gateway.id}
                    onClick={() => {
                      setGatewayFilter('all');
                      setSelectedGatewayId(gateway.id);
                    }}
                    className="focus-ring w-full rounded-lg border border-line bg-zinc-50 p-3 text-left hover:border-moss/40 hover:bg-moss/5"
                  >
                    <span className="block font-semibold text-ink">{gateway.name}</span>
                    <span className="mt-1 block break-all text-xs text-zinc-500">Path: {gateway.sendUrl}</span>
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function PanelHeading({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <p className="text-sm text-zinc-500">{description}</p>
    </div>
  );
}

function TextField({
  label,
  defaultValue,
  placeholder,
  type = 'text',
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-zinc-700">{label}</span>
      <input
        type={type}
        name={fieldName(label)}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required
        className={fieldClass}
      />
    </label>
  );
}

function SelectField({
  label,
  options,
  defaultValue,
}: {
  label: string;
  options: string[];
  defaultValue?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-zinc-700">{label}</span>
      <select name={fieldName(label)} defaultValue={defaultValue} className={fieldClass}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

function SettingsForm({
  title,
  description,
  fields,
  numeric = false,
  onSave,
}: {
  title: string;
  description: string;
  fields: string[][];
  numeric?: boolean;
  onSave: (values: Record<string, string>) => void | Promise<void>;
}) {
  return (
    <div className="p-5">
      <PanelHeading title={title} description={description} />
      <form
        className="mt-5 grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          void onSave(getFormValues(event.currentTarget));
        }}
      >
        {fields.map(([label, value]) => <TextField key={label} label={label} defaultValue={value} type={numeric ? 'number' : 'text'} />)}
        <div className="sm:col-span-2 flex justify-end">
          <Button type="submit"><Save className="size-4" />Save changes</Button>
        </div>
      </form>
    </div>
  );
}

function fieldName(label: string) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function getFormValues(form: HTMLFormElement) {
  const values = Object.fromEntries(
    Array.from(new FormData(form).entries()).map(([key, value]) => [key, String(value)]),
  );

  form.querySelectorAll<HTMLInputElement>('input[type="checkbox"][name]').forEach((checkbox) => {
    values[checkbox.name] = checkbox.checked ? 'true' : 'false';
  });

  return values;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Unexpected Supabase error.';
}

function GatewayField({
  label,
  value,
  type = 'text',
  disabled = false,
  onChange,
}: {
  label: string;
  value: string | number;
  type?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="text-sm font-medium text-zinc-700">{label}</span>
      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.value)}
        className={`${fieldClass} disabled:bg-zinc-100 disabled:text-zinc-500`}
      />
    </label>
  );
}
