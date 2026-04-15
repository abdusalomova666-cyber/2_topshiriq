import { useState, useEffect } from 'react'
import {
  useWeb3ModalProvider,
  useWeb3ModalAccount,
  useWeb3Modal
} from '@web3modal/ethers/react'
import { BrowserProvider, Contract, formatUnits } from 'ethers'
import { PlusCircle, Eye, Settings, TerminalSquare, AlertCircle, CheckCircle2, CloudLightning } from 'lucide-react'
import './App.css'

// Simple Storage Contract Address (Sepolia Testnet)
const contractAddress = "0x89D5db5F07119f18BcdA102A2fcF9cf5D20739e0"

// Valid ABI for Ethers.js
const contractABI = [
  "function set(uint256 x) public",
  "function get() public view returns (uint256)"
]

function App() {
  const { open } = useWeb3Modal()
  const { address, chainId, isConnected } = useWeb3ModalAccount()
  const { walletProvider } = useWeb3ModalProvider()

  const [storedValue, setStoredValue] = useState("...")
  const [newValue, setNewValue] = useState("")
  const [txStatus, setTxStatus] = useState("idle") // idle, pending, success, error
  const [txMessage, setTxMessage] = useState("")
  const [balance, setBalance] = useState("0")

  // Function to create a contract instance for reading
  async function getContractRead() {
    if (!walletProvider) throw new Error("Wallet provider not found")
    const provider = new BrowserProvider(walletProvider)
    return new Contract(contractAddress, contractABI, provider)
  }

  // Function to create a contract instance for writing
  async function getContractWrite() {
    if (!walletProvider) throw new Error("Wallet provider not found")
    const provider = new BrowserProvider(walletProvider)
    const signer = await provider.getSigner()
    return new Contract(contractAddress, contractABI, signer)
  }

  // Read balance
  useEffect(() => {
    async function fetchBalance() {
      if (isConnected && walletProvider) {
        const provider = new BrowserProvider(walletProvider)
        const bal = await provider.getBalance(address)
        setBalance(formatUnits(bal, 18))
      }
    }
    fetchBalance()
  }, [isConnected, address, walletProvider, txStatus])

  // Call the view function
  const readContract = async () => {
    if (!isConnected) {
      alert("Oldin hamyonni ulang!")
      return
    }
    try {
      setStoredValue("Yüklənməkdədir...")
      const contract = await getContractRead()
      const data = await contract.get()
      setStoredValue(data.toString())
    } catch (error) {
      console.error(error)
      setStoredValue("Xatolik :(")
    }
  }

  // Call the send function
  const writeContract = async () => {
    if (!isConnected) {
      alert("Oldin hamyonni ulang!")
      return
    }
    if (!newValue) {
      alert("Qiymat kiriting!")
      return
    }

    try {
      setTxStatus("pending")
      setTxMessage("Tranzaksiya tarmoqqa yuborilmoqda. MetaMask-da tasdiqlang...")
      
      const contract = await getContractWrite()
      
      // Send transaction
      const tx = await contract.set(newValue)
      
      setTxMessage(`Tranzaksiya yuborildi qabul qilinishi kutilmoqda. Tx hash: ${tx.hash}`)
      
      // Wait for confirmation
      await tx.wait()
      
      setTxStatus("success")
      setTxMessage(`Tranzaksiya muvaffaqiyatli tasdiqlandi! 👍`)
      setNewValue("")
      readContract() // Refresh value
      
    } catch (error) {
      console.error(error)
      setTxStatus("error")
      // Catch standard Web3 user rejection error
      if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
        setTxMessage("Siz tranzaksiyani bekor qildingiz.")
      } else {
        setTxMessage(`Xatolik: ${error.message || "Noma'lum xatolik ro'y berdi"}`)
      }
    }
  }

  return (
    <>
      <nav className="navbar">
        <div className="logo">
          <CloudLightning size={28} color="var(--primary)" /> DApp<span>Connect</span>
        </div>
        
        {/* Web3Modal button automatically triggers modal to choose multiple wallets */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {isConnected && (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
              Balans: <strong>{Number(balance).toFixed(3)} ETH</strong>
            </div>
          )}
          <button className="btn btn-secondary" style={{ width:'auto', padding:'0.6rem 1.2rem' }} onClick={() => open()}>
            <w3m-button balance="hide" />
          </button>
        </div>
      </nav>

      <div className="container">
        
        <div className="header">
          <h1>React + Multi-Wallet Web3 DApp</h1>
          <p>
            MetaMask, Coinbase yoki WalletConnect orqali ulaning. Smart-kontrakt orqali ma'lumot o'qish,
            ma'lumot yozish (tranzaksiya yuborish) va tranzaksiya holatlarini real vaqt rejimida kuzatib boring.
          </p>
        </div>

        <div className="grid">
          
          {/* Card 1: View Function */}
          <div className="card">
            <h2><Eye size={22} /> Kontraktdan O'qish (View)</h2>
            <div style={{ marginBottom: '1.5rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
              Quyidagi tugma orqali testnetdan joriy saqlangan raqamni o'qiymiz.
            </div>
            
            <button 
              className="btn btn-secondary" 
              onClick={readContract}
            >
              Ma'lumotni O'qish
            </button>
            <div className="result-box">
              {storedValue}
            </div>
          </div>

          {/* Card 2: Send Transaction */}
          <div className="card">
            <h2><PlusCircle size={22} /> Kontraktga Yozish (Send)</h2>
            <div style={{ marginBottom: '1.5rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
              Tranzaksiya yuborish. Tarmoqqa saqlanishi uchun biroz vaqt va Gas sarflanadi.
            </div>

            <div className="form-group">
              <label>Yangi raqam kiriting</label>
              <input 
                type="number" 
                placeholder="Masalan: 123"
                value={newValue}
                onChange={e => setNewValue(e.target.value)}
              />
            </div>

            <button 
              className="btn btn-primary" 
              onClick={writeContract}
              disabled={txStatus === 'pending'}
            >
              {txStatus === 'pending' ? (
                <> <div className="loader"></div> Tasdiqlanmoqda... </>
              ) : (
                'Tranzaksiyani Yuborish (Set)'
              )}
            </button>
          </div>
        </div>

        {/* Transaction Status Box */}
        <div className="tx-status-card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TerminalSquare size={20} /> Tranzaksiya Holati
          </h2>
          
          <div className="tx-body">
            {txStatus === 'idle' && (
              <div className="status-badge status-idle">
                Kutilmoqda
              </div>
            )}
            {txStatus === 'pending' && (
              <div className="status-badge status-pending">
                <Settings size={14} className="loader" style={{animation: 'spin 2s linear infinite', border:'none'}} /> Bajarilmoqda
              </div>
            )}
            {txStatus === 'success' && (
              <div className="status-badge status-success">
                <CheckCircle2 size={16} /> Muvaffaqiyatli
              </div>
            )}
            {txStatus === 'error' && (
              <div className="status-badge status-error">
                <AlertCircle size={16} /> Xatolik
              </div>
            )}
            
            <div className="tx-message">
              {txMessage || "Kontrakt yuborilish tayyorlanmoqda. Holatlar bu yerda ko'rsatiladi."}
            </div>
          </div>
        </div>

      </div>
    </>
  )
}

export default App
