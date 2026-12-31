
import { createClient } from
'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabase = createClient(
  'https://rmcmyrxeeqmifuqilyli.supabase.co',
  'sb_publishable_dpWNw7vljcsLJLVFTlOdcg_PgfP4_uw'
);

// Clear previous login whenever Admin Login page opens
sessionStorage.removeItem('adminLoginAllowed');
await supabase.auth.signOut();

document.getElementById('loginForm').addEventListener(
  'submit', async function(event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const message = document.getElementById('message');

    message.textContent = 'Signing in...';

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email, password
        });

      if (error) throw error;

      const { data: roleData, error: roleError } =
        await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', data.user.id)
          .single();

      if (roleError || !roleData) {
        await supabase.auth.signOut();
        throw new Error('Admin access denied.');
      }

      if (!['owner', 'member'].includes(roleData.role)) {
        await supabase.auth.signOut();
        throw new Error('Unauthorized account.');
      }

      message.textContent = 'Login successful...';

      sessionStorage.setItem('adminLoginAllowed', 'true');
      window.location.href = 'admin.html';

    } catch (error) {
      message.textContent =
        error.message === 'Admin access denied.' ||
        error.message === 'Unauthorized account.'
          ? error.message
          : 'Login failed. Check email and password.';
    }
  }
);
