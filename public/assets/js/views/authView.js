/**
 * Authentication View Controller (Login & Register Forms)
 */

const AuthView = {
  init() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');

    if (tabLogin && tabRegister) {
      tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
      });

      tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.style.display = 'block';
        loginForm.style.display = 'none';
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const btn = loginForm.querySelector('button[type="submit"]');

        try {
          btn.disabled = true;
          btn.innerHTML = 'Logging in...';

          const res = await API.auth.login({ email, password });
          Utils.showToast(`Welcome back, ${res.data.user.name}!`, 'success');
          
          Router.state.user = res.data.user;
          NavbarComponent.updateUserDisplay(res.data.user);
          Router.showAppLayout();
          Router.navigateTo('dashboard');
        } catch (err) {
          Utils.showToast(err.message || 'Login failed. Check credentials.', 'error');
        } finally {
          btn.disabled = false;
          btn.innerHTML = 'Sign In';
        }
      });
    }

    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const btn = registerForm.querySelector('button[type="submit"]');

        try {
          btn.disabled = true;
          btn.innerHTML = 'Creating account...';

          const res = await API.auth.register({ name, email, password });
          Utils.showToast('Account created successfully!', 'success');
          
          Router.state.user = res.data.user;
          NavbarComponent.updateUserDisplay(res.data.user);
          Router.showAppLayout();
          Router.navigateTo('dashboard');
        } catch (err) {
          Utils.showToast(err.message || 'Registration failed.', 'error');
        } finally {
          btn.disabled = false;
          btn.innerHTML = 'Create Account';
        }
      });
    }

    // Toggle Password Visibility
    document.querySelectorAll('.password-toggle-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const input = e.currentTarget.previousElementSibling;
        if (input.type === 'password') {
          input.type = 'text';
          e.currentTarget.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a9.964 9.964 0 014.122-.963c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21f-9-9"/></svg>`;
        } else {
          input.type = 'password';
          e.currentTarget.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>`;
        }
      });
    });
  }
};
