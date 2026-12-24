import type { SupabaseClient } from '@supabase/supabase-js';
import { pushDeviceInputSchema } from '../../schemas';
import type { ApiClient } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';

type PushDevicesApi = Pick<ApiClient, 'registerPushDevice' | 'unregisterPushDevice'>;

/** Les téléphones qui reçoivent les notifications push (table `push_devices`, sprint 15). */
export function pushDevicesApi(supabase: SupabaseClient): PushDevicesApi {
  async function requireSession() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw unauthenticated();
  }

  return {
    async registerPushDevice(input) {
      await requireSession();
      const { token, platform } = parseInput(pushDeviceInputSchema, input);
      const { error } = await supabase.rpc('register_push_device', {
        p_token: token,
        p_platform: platform,
      });
      if (error) throw fromDbError(error);
    },

    async unregisterPushDevice(token) {
      await requireSession();
      const { error } = await supabase.from('push_devices').delete().eq('token', token);
      if (error) throw fromDbError(error);
    },
  };
}
