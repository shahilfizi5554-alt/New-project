import { getSupabaseClient } from '../lib/supabase';

export type SiteStatus = 'Live' | 'Maintenance';
export type PaymentMode = 'deposit' | 'withdrawal';

export type Banner = {
  id: number;
  title: string;
  placement: string;
  status: 'Published' | 'Paused';
};

export type PayGroup = {
  id: number;
  name: string;
  systemName: string;
  scope: string;
  maxBonus: number;
};

export type Gateway = {
  id: number;
  payTypeId: number;
  name: string;
  systemName: string;
  minPrice: number;
  maxPrice: number;
  scope: string;
  sendUrl: string;
  bonus: number;
  mode: PaymentMode;
};

export type GiftTier = {
  id: number;
  deposit: number;
  gift: number;
};

export type WebsiteSettings = {
  siteStatus: SiteStatus;
  heroTitle: string;
  heroSubtitle: string;
  region: string;
  banners: Banner[];
  configuration: Record<string, Record<string, string>>;
};

export type WebsiteManagementData = {
  website: WebsiteSettings;
  groups: PayGroup[];
  gateways: Gateway[];
  giftTiers: GiftTier[];
};

async function currentUserId() {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.getUser();

  if (error) throw error;
  if (!data.user) throw new Error('An authenticated administrator is required.');

  return data.user.id;
}

export async function loadWebsiteManagement(): Promise<WebsiteManagementData> {
  const client = getSupabaseClient();
  const [websiteResult, groupsResult, gatewaysResult, giftTiersResult] = await Promise.all([
    client
      .from('website_settings')
      .select('site_status, hero_title, hero_subtitle, region, banners, configuration')
      .eq('id', 'default')
      .single(),
    client
      .from('payment_groups')
      .select('pay_id, name, system_name, scope, max_bonus')
      .order('pay_id'),
    client
      .from('payment_gateways')
      .select(
        'gateway_id, pay_type_id, name, system_name, min_price, max_price, scope, send_url, bonus, mode',
      )
      .order('gateway_id'),
    client
      .from('payment_gift_tiers')
      .select('tier_id, deposit_amount, gift_amount')
      .order('deposit_amount'),
  ]);

  const firstError =
    websiteResult.error ?? groupsResult.error ?? gatewaysResult.error ?? giftTiersResult.error;
  if (firstError) throw firstError;
  if (!websiteResult.data) throw new Error('Website settings were not found.');

  const websiteRow = websiteResult.data;
  const banners = Array.isArray(websiteRow.banners) ? (websiteRow.banners as Banner[]) : [];
  const configuration =
    websiteRow.configuration &&
    typeof websiteRow.configuration === 'object' &&
    !Array.isArray(websiteRow.configuration)
      ? (websiteRow.configuration as Record<string, Record<string, string>>)
      : {};

  return {
    website: {
      siteStatus: websiteRow.site_status as SiteStatus,
      heroTitle: websiteRow.hero_title,
      heroSubtitle: websiteRow.hero_subtitle,
      region: websiteRow.region,
      banners,
      configuration,
    },
    groups: (groupsResult.data ?? []).map((row) => ({
      id: row.pay_id,
      name: row.name,
      systemName: row.system_name,
      scope: row.scope,
      maxBonus: Number(row.max_bonus),
    })),
    gateways: (gatewaysResult.data ?? []).map((row) => ({
      id: row.gateway_id,
      payTypeId: row.pay_type_id,
      name: row.name,
      systemName: row.system_name,
      minPrice: Number(row.min_price),
      maxPrice: Number(row.max_price),
      scope: row.scope,
      sendUrl: row.send_url,
      bonus: Number(row.bonus),
      mode: row.mode as PaymentMode,
    })),
    giftTiers: (giftTiersResult.data ?? []).map((row) => ({
      id: row.tier_id,
      deposit: Number(row.deposit_amount),
      gift: Number(row.gift_amount),
    })),
  };
}

export async function saveWebsiteSettings(settings: WebsiteSettings) {
  const client = getSupabaseClient();
  const userId = await currentUserId();
  const { error } = await client.from('website_settings').upsert(
    {
      id: 'default',
      site_status: settings.siteStatus,
      hero_title: settings.heroTitle,
      hero_subtitle: settings.heroSubtitle,
      region: settings.region,
      banners: settings.banners,
      configuration: settings.configuration,
      updated_at: new Date().toISOString(),
      updated_by: userId,
    },
    { onConflict: 'id' },
  );

  if (error) throw error;
}

export async function savePayGroup(group: PayGroup) {
  const client = getSupabaseClient();
  const userId = await currentUserId();
  const { error } = await client.from('payment_groups').upsert(
    {
      pay_id: group.id,
      name: group.name,
      system_name: group.systemName,
      scope: group.scope,
      max_bonus: group.maxBonus,
      updated_at: new Date().toISOString(),
      updated_by: userId,
    },
    { onConflict: 'pay_id' },
  );

  if (error) throw error;
}

export async function saveGateway(gateway: Gateway) {
  const client = getSupabaseClient();
  const userId = await currentUserId();
  const { error } = await client.from('payment_gateways').upsert(
    {
      gateway_id: gateway.id,
      pay_type_id: gateway.payTypeId,
      name: gateway.name,
      system_name: gateway.systemName,
      min_price: gateway.minPrice,
      max_price: gateway.maxPrice,
      scope: gateway.scope,
      send_url: gateway.sendUrl,
      bonus: gateway.bonus,
      mode: gateway.mode,
      updated_at: new Date().toISOString(),
      updated_by: userId,
    },
    { onConflict: 'gateway_id' },
  );

  if (error) throw error;
}

export async function saveGiftTier(tier: GiftTier) {
  const client = getSupabaseClient();
  const userId = await currentUserId();
  const { error } = await client.from('payment_gift_tiers').upsert(
    {
      tier_id: tier.id,
      deposit_amount: tier.deposit,
      gift_amount: tier.gift,
      updated_at: new Date().toISOString(),
      updated_by: userId,
    },
    { onConflict: 'tier_id' },
  );

  if (error) throw error;
}

export async function deleteGiftTier(id: number) {
  const client = getSupabaseClient();
  const { error } = await client.from('payment_gift_tiers').delete().eq('tier_id', id);

  if (error) throw error;
}
