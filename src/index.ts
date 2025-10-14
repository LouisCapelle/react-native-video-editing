// Reexport the native module. On web, it will be resolved to ReactNativeVideoEditingModule.web.ts
// and on native platforms to ReactNativeVideoEditingModule.ts
export { default } from './ReactNativeVideoEditingModule';
export { default as ReactNativeVideoEditingView } from './ReactNativeVideoEditingView';
export * from  './ReactNativeVideoEditing.types';
