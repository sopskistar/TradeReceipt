import type {Metadata} from 'next';
import './styles.css';
export const metadata:Metadata={title:'TradeReceipt — Every trade deserves a receipt',description:'Discover the hidden cost of every crypto trade with verified Solana transactions and historical CoinGecko market data.',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
