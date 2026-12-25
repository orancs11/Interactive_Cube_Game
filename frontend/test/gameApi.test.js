import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fetchConfig, requestLayout } from '../src/api/gameApi.js';

const respond = (body, ok = true, status = 200) => ({ ok, status, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe('gameApi', () => {
  it('sends count, mode and field size to the layout endpoint (the mode must not be dropped)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respond({ cubes: [] }));
    vi.stubGlobal('fetch', fetchMock);

    await requestLayout({ count: 5, mode: 'SAFE', width: 1280, height: 800 });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/layout');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({ count: 5, mode: 'SAFE', width: 1280, height: 800 });
  });

  it("turns the backend's problem detail into the error message", async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond({ detail: 'count must be between 1 and 6 in safe mode' }, false, 400)));
    await expect(requestLayout({ count: 7, mode: 'SAFE', width: 1, height: 1 })).rejects.toThrow('count must be between 1 and 6 in safe mode');
  });

  it('reports an unreachable server', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')));
    await expect(fetchConfig()).rejects.toBeInstanceOf(ApiError);
    await expect(fetchConfig()).rejects.toThrow('Cannot reach the game server');
  });
});
