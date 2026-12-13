declare module '@gradio/client' {
  export const Client: {
    connect: (space: string, opts?: { token?: string; hf_token?: string }) => Promise<any>;
  };
  export function handle_file(input: Blob | string): any;
}
