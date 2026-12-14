import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Tab-Hoarder Tamagotchi',
    short_name: 'Tabby',
    description:
      'Keep your Chrome tabs tidy to keep Tabby healthy, happy, and evolving from Pixel Egg to Tab Dragon.',
    permissions: ['tabs', 'tabGroups', 'storage', 'alarms'],
    action: {
      default_title: 'Tab-Hoarder Tamagotchi',
    },
  },
});
