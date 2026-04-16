import React, { useState, useEffect } from 'react';
import { Layout, Menu, Button, message, Spin, Card, Row, Col } from 'antd';
import {
  HomeOutlined,
  CalculatorOutlined,
  HistoryOutlined,
  UserOutlined,
  SettingOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import CalculatorForm from './components/CalculatorForm';
import CalculationHistory from './components/CalculationHistory';
import UserProfile from './components/UserProfile';
import './App.css';

const { Header, Content, Footer, Sider } = Layout;

const App: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState('calculator');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 模拟加载数据
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  const menuItems = [
    {
      key: 'home',
      icon: <HomeOutlined />,
      label: '首页',
    },
    {
      key: 'calculator',
      icon: <CalculatorOutlined />,
      label: '购房计算器',
    },
    {
      key: 'history',
      icon: <HistoryOutlined />,
      label: '计算历史',
    },
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
    {
      key: 'help',
      icon: <QuestionCircleOutlined />,
      label: '使用帮助',
    },
  ];

  const renderContent = () => {
    switch (selectedMenu) {
      case 'home':
        return (
          <Card title="欢迎使用购房金额自动测算系统">
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <h1>🏠 购房金额自动测算系统</h1>
              <p style={{ fontSize: '16px', color: '#666', marginTop: '20px' }}>
                专业的购房金融计算器，帮助您精准计算购房总成本、贷款方案和税费明细
              </p>
              <Button 
                type="primary" 
                size="large" 
                icon={<CalculatorOutlined />}
                onClick={() => setSelectedMenu('calculator')}
                style={{ marginTop: '30px' }}
              >
                开始计算
              </Button>
            </div>
          </Card>
        );
      case 'calculator':
        return <CalculatorForm />;
      case 'history':
        return <CalculationHistory />;
      case 'profile':
        return <UserProfile />;
      case 'settings':
        return (
          <Card title="系统设置">
            <p>系统设置功能开发中...</p>
          </Card>
        );
      case 'help':
        return (
          <Card title="使用帮助">
            <h3>📖 使用说明</h3>
            <ol>
              <li>选择"购房计算器"菜单</li>
              <li>输入房屋基本信息（价格、面积、城市等）</li>
              <li>配置贷款参数（首付比例、年限、利率等）</li>
              <li>点击"计算"按钮获取详细结果</li>
              <li>可以保存计算结果或导出报告</li>
            </ol>
          </Card>
        );
      default:
        return <CalculatorForm />;
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div className="demo-logo-vertical" style={{ height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {!collapsed ? (
            <h2 style={{ color: 'white', margin: 0 }}>🏠 购房计算</h2>
          ) : (
            <CalculatorOutlined style={{ color: 'white', fontSize: '24px' }} />
          )}
        </div>
        <Menu
          theme="dark"
          selectedKeys={[selectedMenu]}
          mode="inline"
          items={menuItems}
          onClick={({ key }) => setSelectedMenu(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: '24px' }}>
          <div style={{ paddingLeft: '24px' }}>
            <h2 style={{ margin: 0 }}>
              {selectedMenu === 'home' && '首页'}
              {selectedMenu === 'calculator' && '购房计算器'}
              {selectedMenu === 'history' && '计算历史'}
              {selectedMenu === 'profile' && '个人中心'}
              {selectedMenu === 'settings' && '系统设置'}
              {selectedMenu === 'help' && '使用帮助'}
            </h2>
          </div>
          <div>
            <Button type="text" icon={<QuestionCircleOutlined />}>
              帮助
            </Button>
          </div>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, minHeight: 280 }}>
          {renderContent()}
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          购房金额自动测算系统 ©{new Date().getFullYear()} Created by OpenClaw
        </Footer>
      </Layout>
    </Layout>
  );
};

export default App;