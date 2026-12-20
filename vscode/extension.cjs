const vscode = require('vscode');
const { lookup } = require('./client.cjs');
const KEY = 'opicalc.apiKey';

function activate(context) {
  const register = (id, fn) => context.subscriptions.push(vscode.commands.registerCommand('opicalc.' + id, async () => {
    try { await fn(); }
    catch (error) { vscode.window.showErrorMessage('OpiCalc: ' + (error.message || 'Request failed.')); }
  }));
  register('setKey', async () => {
    const key = await vscode.window.showInputBox({ prompt: 'OpiCalc API key', password: true, ignoreFocusOut: true });
    if (key?.trim()) {
      await context.secrets.store(KEY, key.trim());
      vscode.window.showInformationMessage('OpiCalc API key saved in VS Code Secret Storage.');
    }
  });
  register('deleteKey', async () => {
    await context.secrets.delete(KEY);
    vscode.window.showInformationMessage('OpiCalc API key removed.');
  });
  register('docs', () => vscode.env.openExternal(vscode.Uri.parse('https://www.opicalc.com/developers/docs')));
  for (const kind of ['drugs', 'calculators', 'guidelines', 'interactions']) {
    register(kind, async () => {
      const key = await context.secrets.get(KEY);
      if (!key) {
        const action = await vscode.window.showInformationMessage('Set an OpiCalc API key to continue.', 'Set API Key');
        if (action) await vscode.commands.executeCommand('opicalc.setKey');
        return;
      }
      const values = [];
      const prompts = kind === 'interactions' ? ['First drug name', 'Second drug name'] : ['Search ' + kind];
      for (const prompt of prompts) {
        const value = await vscode.window.showInputBox({
          prompt: prompt + ' (do not enter patient information)',
          ignoreFocusOut: true, validateInput: v => !v.trim() || v.length > 100 ? 'Enter 1–100 characters.' : null,
        });
        if (value === undefined) return;
        values.push(value.trim());
      }
      const result = await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification, title: 'OpiCalc reference lookup',
      }, () => lookup(kind, values, key));
      const doc = await vscode.workspace.openTextDocument({ language: 'json', content: JSON.stringify(result, null, 2) });
      await vscode.window.showTextDocument(doc, { preview: true });
    });
  }
}
module.exports = { activate };
