import { afterEach, describe, expect, it, vi } from 'vitest';
import { app } from './app.js';

describe('error handling', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('returns 404 with attempted route for non-existent route', async () => {
        const url = '/where-am-i';
        const res = await app.request(url);
        expect(res.status).toEqual(404);
        expect(await res.json()).toEqual({ message: `Not Found - ${url}` });
    });

    it('returns HTTPException response', async () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const res = await app.request('/error');
        expect(errorSpy).toHaveBeenCalledOnce();
        expect(res.status).toEqual(418);
        expect(await res.text()).toEqual(`I'm a teapot`);
    });
});
