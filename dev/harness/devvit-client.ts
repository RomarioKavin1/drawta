/** Stand-in for '@devvit/web/client': only what src/client imports. */
export const requestExpandedMode = (_event: Event, entry: string): void => {
  location.href = `/${entry}.html`;
};
export const exitExpandedMode = (_event: Event): void => {
  location.href = '/splash.html';
};
export const navigateTo = (url: string): void => console.log('[harness] navigateTo', url);
export const showLoginPrompt = (): void => console.log('[harness] showLoginPrompt');
export const canRunAsUser = async (_event: Event): Promise<boolean> => true;
