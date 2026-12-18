// The server that delivers files from IPFS. To use another one, for example a
// home node, set VITE_IPFS_GATEWAY in frontend/.env.
export const IPFS_GATEWAY: string =
  import.meta.env.VITE_IPFS_GATEWAY ?? "https://ipfs.filebase.io/ipfs/";
