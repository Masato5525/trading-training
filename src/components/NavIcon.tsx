export function NavIcon({name}:{name:string}) {
  const paths:Record<string,string> = {
    home:'M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9',
    setup:'M4 3h16v18H4zM8 7h8M8 11h8M8 15h5',
    charts:'M3 3v18h18M6 16l4-5 4 2 6-8',
    trade:'M4 5h16v14H4zM8 9h8M8 13h5',
    stats:'M4 21V11h4v10M10 21V4h4v17M16 21V8h4v13',
    materials:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',
    settings:'M3 6h18M3 12h18M3 18h18M8 3v6M16 9v6M8 15v6',
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]??paths.home}/></svg>;
}
