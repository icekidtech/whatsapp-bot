declare module 'qrcode-terminal' {
  interface GenerateOptions {
    small?: boolean;
  }
  
  function generate(text: string, options?: GenerateOptions): void;
  function generate(text: string, callback?: (qrcode: string) => void): void;
  function generate(text: string, options: GenerateOptions, callback: (qrcode: string) => void): void;
  
  export { generate };
}