/**
 * Profile & Settings View Controller
 */

const ProfileView = {
  init() {
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
      profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = profileForm.querySelector('button[type="submit"]');

        const name = document.getElementById('profile-name').value;
        const email = document.getElementById('profile-email').value;
        const bio = document.getElementById('profile-bio').value;
        const newPassword = document.getElementById('profile-new-password').value;

        try {
          btn.disabled = true;
          btn.innerText = 'Saving changes...';

          const res = await API.auth.updateProfile({ name, email, bio, new_password: newPassword });
          Utils.showToast('Profile updated successfully!', 'success');

          Router.state.user = res.data.user;
          NavbarComponent.updateUserDisplay(res.data.user);
        } catch (err) {
          Utils.showToast(err.message || 'Failed to update profile', 'error');
        } finally {
          btn.disabled = false;
          btn.innerText = 'Save Changes';
        }
      });
    }
  },

  render() {
    const user = Router.state.user;
    if (!user) return;

    const nameInput = document.getElementById('profile-name');
    const emailInput = document.getElementById('profile-email');
    const bioInput = document.getElementById('profile-bio');

    if (nameInput) nameInput.value = user.name || '';
    if (emailInput) emailInput.value = user.email || '';
    if (bioInput) bioInput.value = user.bio || '';
  }
};
