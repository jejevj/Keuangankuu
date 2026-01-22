import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useStore } from '../store/useAppStore';
import { formatDate } from '../utils/dateHelpers';

const SettingsScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [exporting, setExporting] = useState(false);

  const { transactions, categories, fetchTransactions, themeMode, toggleTheme } = useStore();

  const isDarkMode = themeMode === 'dark';

  const handleExportPDF = async () => {
    if (transactions.length === 0) {
      Alert.alert('Info', 'Tidak ada transaksi untuk diekspor');
      return;
    }

    setExporting(true);

    try {
      let htmlContent = `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #333; text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
              th { background-color: #f5f5f5; }
              .income { color: green; }
              .expense { color: red; }
              .total { margin-top: 20px; font-weight: bold; }
            </style>
          </head>
          <body>
            <h1>Laporan Keuangan</h1>
            <p>Tanggal Export: ${formatDate(new Date(), 'long')}</p>
            <table>
              <tr>
                <th>Tanggal</th>
                <th>Kategori</th>
                <th>Deskripsi</th>
                <th>Tipe</th>
                <th>Jumlah</th>
              </tr>
      `;

      transactions.forEach((t) => {
        const category = categories.find((c) => c.id === t.categoryId);
        const typeClass = t.type === 'income' ? 'income' : 'expense';
        htmlContent += `
          <tr>
            <td>${formatDate(new Date(t.date), 'short')}</td>
            <td>${category?.icon || ''} ${category?.name || 'Lainnya'}</td>
            <td>${t.description}</td>
            <td>${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</td>
            <td class="${typeClass}">Rp ${t.amount.toLocaleString('id-ID')}</td>
          </tr>
        `;
      });

      htmlContent += `
            </table>
            <div class="total">
              <p>Total Transaksi: ${transactions.length}</p>
            </div>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html: htmlContent });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert('Info', 'Fitur share tidak tersedia di device ini');
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal mengekspor PDF');
    } finally {
      setExporting(false);
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Hapus Semua Data',
      'Apakah Anda yakin ingin menghapus semua data transaksi? Tindakan ini tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Info', 'Fitur ini memerlukan implementasi lebih lanjut');
          },
        },
      ]
    );
  };

  const handleRateApp = () => {
    Linking.openURL('https://play.google.com/store/apps/details?id=com.your.app');
  };

  const handleContact = () => {
    Linking.openURL('mailto:support@yourapp.com');
  };

  const menuItems = [
    {
      title: 'Kelola Kategori',
      icon: 'folder-outline',
      subtitle: 'Tambah, edit, hapus kategori',
      onPress: () => navigation.navigate('Categories'),
    },
    {
      title: 'Notifikasi',
      icon: 'notifications-outline',
      subtitle: 'Pengingat dan alert',
      right: <Switch value={notifications} onValueChange={setNotifications} trackColor={{ false: isDarkMode ? '#444' : '#D1D5DB', true: '#88AB8E' }} />,
    },
    {
      title: 'Mode Gelap',
      icon: 'moon-outline',
      subtitle: 'Tampilan gelap',
      right: <Switch value={isDarkMode} onValueChange={toggleTheme} trackColor={{ false: isDarkMode ? '#444' : '#D1D5DB', true: '#88AB8E' }} />,
    },
    {
      title: 'Export Laporan',
      icon: 'document-text-outline',
      subtitle: 'Ekspor ke PDF',
      onPress: handleExportPDF,
      loading: exporting,
    },
    {
      title: 'Beri Rating',
      icon: 'star-outline',
      subtitle: 'Rate aplikasi di Play Store',
      onPress: handleRateApp,
    },
    {
      title: 'Hubungi Kami',
      icon: 'mail-outline',
      subtitle: 'Kirim feedback atau pertanyaan',
      onPress: handleContact,
    },
    {
      title: 'Hapus Semua Data',
      icon: 'trash-outline',
      subtitle: 'Bersihkan data transaksi',
      onPress: handleClearData,
      danger: true,
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDarkMode ? '#1A1A2E' : '#EEE7DA' }]} edges={['top']}>
      <Header title="Pengaturan" />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Card style={[styles.aboutCard, { backgroundColor: isDarkMode ? '#16213E' : '#F2F1EB' }]}>
          <Text style={styles.appIcon}>💰</Text>
          <Text style={[styles.appName, { color: isDarkMode ? '#E8E8E8' : '#2D3436' }]}>Keuanganku</Text>
          <Text style={[styles.appVersion, { color: isDarkMode ? '#A0A0A0' : '#636E72' }]}>Versi 1.0.0</Text>
          <Text style={[styles.appDescription, { color: isDarkMode ? '#A0A0A0' : '#636E72' }]}>
            Aplikasi pencatatan keuangan sederhana untuk mengelola pemasukan dan pengeluaran harian Anda.
          </Text>
        </Card>

        <Text style={[styles.sectionTitle, { color: isDarkMode ? '#E8E8E8' : '#2D3436' }]}>Pengaturan</Text>

        <Card style={[styles.menuCard, { backgroundColor: isDarkMode ? '#16213E' : '#F2F1EB' }]}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuItem, index !== menuItems.length - 1 && styles.menuItemBorder, { borderBottomColor: isDarkMode ? '#2C2C2C' : '#D1D5DB' }]}
              onPress={item.onPress}
              disabled={item.loading}
            >
              <View style={styles.menuLeft}>
                <View style={[styles.iconContainer, item.danger && styles.iconContainerDanger, { backgroundColor: isDarkMode ? '#1A1A2E' : '#EEE7DA' }]}>
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={item.danger ? '#E57373' : (isDarkMode ? '#A0A0A0' : '#636E72')}
                  />
                </View>
                <View>
                  <Text style={[styles.menuTitle, item.danger && styles.menuTitleDanger, { color: isDarkMode ? '#E8E8E8' : '#2D3436' }]}>
                    {item.title}
                  </Text>
                  {item.subtitle && (
                    <Text style={[styles.menuSubtitle, { color: isDarkMode ? '#A0A0A0' : '#636E72' }]}>{item.subtitle}</Text>
                  )}
                </View>
              </View>
              <View style={styles.menuRight}>
                {item.right || (
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={isDarkMode ? '#6C6C6C' : '#B2BEC3'}
                  />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </Card>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: isDarkMode ? '#6C6C6C' : '#B2BEC3' }]}>Dibuat dengan ❤️ untuk Anda</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  aboutCard: {
    margin: 16,
    padding: 24,
    alignItems: 'center',
  },
  appIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  appName: {
    fontSize: 22,
    fontWeight: '700',
  },
  appVersion: {
    fontSize: 14,
    marginTop: 4,
  },
  appDescription: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  menuCard: {
    marginHorizontal: 16,
    padding: 0,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconContainerDanger: {
    backgroundColor: '#E5737315',
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  menuTitleDanger: {
    color: '#E57373',
  },
  menuSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  footer: {
    marginTop: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
  },
});

export default SettingsScreen;
