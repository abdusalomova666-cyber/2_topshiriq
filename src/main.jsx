import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Web3Modal setup
import { createWeb3Modal, defaultConfig } from '@web3modal/ethers/react'

// 1. Setup Sepolia (Testnet) & Localhost
const sepolia = {
  chainId: 11155111,
  name: 'Sepolia',
  currency: 'ETH',
  explorerUrl: 'https://sepolia.etherscan.io',
  rpcUrl: 'https://rpc.sepolia.org'
}

const localhost = {
  chainId: 31337,
  name: 'Localhost',
  currency: 'ETH',
  explorerUrl: '',
  rpcUrl: 'http://127.0.0.1:8545'
}

// 2. Set Project Id from WalletConnect (this is a test/burner project ID)
const projectId = 'b21235177218ef8f3edce9c629fb8fa7'

// 3. Create a Component configuration
const metadata = {
  name: 'React Web3 DApp',
  description: 'Multi-wallet connection with React & Web3Modal',
  url: 'https://web3modal.com', 
  icons: ['https://avatars.githubusercontent.com/u/37784886']
}

// 4. Create Web3Modal instance
// This gives us MetaMask, Coinbase, WalletConnect, etc. out of the box
createWeb3Modal({
  ethersConfig: defaultConfig({ 
    metadata,
    defaultChainId: 11155111,
    enableEIP6963: true,
    enableInjected: true,
    enableCoinbase: true,
  }),
  chains: [sepolia, localhost],
  projectId,
  enableAnalytics: true
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
