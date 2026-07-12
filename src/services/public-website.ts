import { supabase } from '../lib/supabase';
import type { Banner, SiteStatus } from './website-management';

export type PublicWebsiteConfiguration = Record<string, Record<string, string>>;

export type PublicWebsiteSettings = {
  siteStatus: SiteStatus;
  heroTitle: string;
  heroSubtitle: string;
  region: string;
  banners: Banner[];
  configuration: PublicWebsiteConfiguration;
};

export type PublicSiteColors = {
  primary: string;
  accent: string;
  text: string;
  background: string;
};

export type PublicSiteMessage = {
  title: string;
  message: string;
};

type PublicWebsiteSettingsRow = {
  site_status?: string | null;
  hero_title?: string | null;
  hero_subtitle?: string | null;
  region?: string | null;
  banners?: unknown;
  configuration?: unknown;
};

export const fallbackPublicWebsiteSettings: PublicWebsiteSettings = {
  siteStatus: 'Live',
  heroTitle: 'MyApp Play',
  heroSubtitle: 'Fast rounds, published rules, and free-play previews across every game.',
  region: 'India',
  banners: [
    { id: 1, title: 'Welcome bonus', placement: 'Homepage hero', status: 'Published' },
    { id: 2, title: 'VIP cashback', placement: 'Dashboard rail', status: 'Published' },
  ],
  configuration: {
    colors: {
      primary_color: '#2f6f4e',
      accent_color: '#d95f45',
      text_color: '#18181b',
      page_background: '#f5f6f2',
    },
    'web-message': {
      message_title: 'Services online',
      message: 'Games, wallet, and rewards are available.',
      message_enabled: 'true',
    },
    'welcome-message': {
      message_title: 'Welcome to MyApp',
      message: 'Your account is ready. Explore the latest games and rewards.',
      message_enabled: 'true',
    },
  },
};

export async function loadPublicWebsiteSettings(): Promise<PublicWebsiteSettings> {
  if (!supabase) {
    return fallbackPublicWebsiteSettings;
  }

  const { data, error } = await supabase.rpc('get_public_website_settings');

  if (error) {
    return fallbackPublicWebsiteSettings;
  }

  const row = Array.isArray(data) ? data[0] : data;

  return normalizePublicSettings(row as PublicWebsiteSettingsRow | null | undefined);
}

export function getPublicSiteColors(settings: PublicWebsiteSettings): PublicSiteColors {
  return {
    primary: getColorValue(settings, 'Primary color', '#2f6f4e'),
    accent: getColorValue(settings, 'Accent color', '#d95f45'),
    text: getColorValue(settings, 'Text color', '#18181b'),
    background: getColorValue(settings, 'Page background', '#f5f6f2'),
  };
}

export function getPublicConfigValue(
  settings: PublicWebsiteSettings,
  section: string,
  label: string,
  fallback: string,
) {
  const value = settings.configuration[section]?.[fieldName(label)];

  return value?.trim() || fallback;
}

export function getPublicSiteMessage(
  settings: PublicWebsiteSettings,
  section: 'web-message' | 'welcome-message',
  fallback: PublicSiteMessage,
): PublicSiteMessage | null {
  const enabled = getPublicConfigValue(settings, section, 'Message enabled', 'true');

  if (enabled.toLowerCase() === 'false') {
    return null;
  }

  return {
    title: getPublicConfigValue(settings, section, 'Message title', fallback.title),
    message: getPublicConfigValue(settings, section, 'Message', fallback.message),
  };
}

function normalizePublicSettings(
  row: PublicWebsiteSettingsRow | null | undefined,
): PublicWebsiteSettings {
  if (!row) {
    return fallbackPublicWebsiteSettings;
  }

  return {
    siteStatus: row.site_status === 'Maintenance' ? 'Maintenance' : 'Live',
    heroTitle: row.hero_title?.trim() || fallbackPublicWebsiteSettings.heroTitle,
    heroSubtitle: row.hero_subtitle?.trim() || fallbackPublicWebsiteSettings.heroSubtitle,
    region: row.region?.trim() || fallbackPublicWebsiteSettings.region,
    banners: normalizeBanners(row.banners),
    configuration: normalizeConfiguration(row.configuration),
  };
}

function normalizeBanners(value: unknown): Banner[] {
  if (!Array.isArray(value)) {
    return fallbackPublicWebsiteSettings.banners;
  }

  return value
    .filter((item): item is Partial<Banner> => Boolean(item) && typeof item === 'object')
    .map((item, index): Banner => ({
      id: typeof item.id === 'number' ? item.id : index + 1,
      title: typeof item.title === 'string' && item.title.trim() ? item.title : `Campaign ${index + 1}`,
      placement: typeof item.placement === 'string' ? item.placement : 'Homepage',
      status: item.status === 'Paused' ? 'Paused' : 'Published',
    }))
    .filter((banner) => banner.status === 'Published');
}

function normalizeConfiguration(value: unknown): PublicWebsiteConfiguration {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return fallbackPublicWebsiteSettings.configuration;
  }

  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, Record<string, string>] => {
      const [, section] = entry;

      return Boolean(section) && typeof section === 'object' && !Array.isArray(section);
    }),
  );
}

function getColorValue(settings: PublicWebsiteSettings, label: string, fallback: string) {
  const value = getPublicConfigValue(settings, 'colors', label, fallback);

  return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

function fieldName(label: string) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}
