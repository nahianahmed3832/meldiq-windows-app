import { describe, expect, it } from 'vitest';
import { parseDeepLink } from '../shared/policy';
import { channelPath } from '../shared/channelPath';
import { channelLanding } from '../../packages/web/src/application/channelMove';
import { channelAbilities } from '../../packages/web/src/sync/channelGates';
import type { Route } from '../../packages/web/src/application/router';

const id = 'c_' + 'x'.repeat(22);
const decimal = BigInt('0x1' + Buffer.from(id, 'base64url').toString('hex')).toString();
const route: Route = { section: 'home', conversationId: id, panel: null, threadRoot: null, settingsPage: 'profile', workspacePage: 'overview' };
const old = { id, type: 'CHANNEL', orgId: 'org', joined: true, archived: true, redirectTo: 'live' } as const;
const live = { ...old, id: 'live', archived: false, redirectTo: undefined, canPost: true, canAttach: true, canManage: false };
const channels = { [id]: old, live };
describe('channel moves', () => {
  it('opens old native and decimal web links in the same channel', () => {
    const href = '/home/c/' + id;
    expect(channelPath('/channels/' + '1'.repeat(44) + '/' + decimal)).toBe(href);
    expect(parseDeepLink('meldiq://channels/' + decimal)).toEqual({ kind: 'navigate', href });
    expect(parseDeepLink('meldiq://home/c/' + id)).toEqual({ kind: 'navigate', href });
    expect(parseDeepLink('meldiq://channels/' + id + '/thread/root')).toBeNull();
    expect(channelPath('/channels/' + '9'.repeat(44))).toBeNull();
  });
  it('chooses the destination composer with its file permissions', () => {
    expect(channelLanding(route, channels)).toBe(live.id);
    expect(channelAbilities(live, null, true).attach).toBe(true);
    expect(channelAbilities({ ...live, canAttach: false }, null, true).attach).toBe(false);
  });
  it('preserves history, pins and threads and requires active shared membership', () => {
    expect(channelLanding({ ...route, archive: true }, channels)).toBeNull();
    for (const panel of ['thread', 'pinned', 'details', 'search'] as const) {
      expect(channelLanding({ ...route, panel }, channels)).toBeNull();
    }
    expect(channelLanding(route, { [id]: old })).toBeNull();
    for (const patch of [{ archived: true }, { orgId: 'other' }, { joined: false }, { redirectTo: id }]) {
      expect(channelLanding(route, { ...channels, live: { ...live, ...patch } })).toBeNull();
    }
  });
});
