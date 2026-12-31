
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from '@google/genai';
import {
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Eye,
  EyeOff,
  Send,
  ShieldCheck,
  Wallet,
  ChevronRight,
  Clock3,
  TrendingUp,
  RefreshCw,
  LayoutDashboard,
  Bell,
  CircleHelp
} from 'lucide-react';

import Navbar from './components/Navbar';
import SwapWidget from './components/SwapWidget';
import BankGrid from './components/BankGrid';
import PriceChart from './components/PriceChart';
import AssetsView from './components/AssetsView';
import CardsView from './components/CardsView';
import ActivityStream from './components/ActivityStream';
import PaymentsView from './components/PaymentsView';
import LandingPage from './components/LandingPage';