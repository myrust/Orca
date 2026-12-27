"use client";
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button, Popover, Skeleton, Form, message, Input, Tag } from 'antd';
import { CloseOutlined, PlusOutlined, HolderOutlined, ArrowRightOutlined, SettingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import Icon from '@/components/icon';
import useApiClient from '@/utils/request';
import { useTranslation } from '@/utils/i18n';
import { useClientData } from '@/context/client';
import { useThemeMode } from '@/theme';
import { useLocale } from '@/context/locale';
import { ClientData, AppConfigItem } from '@/types/index';
import OperateModal from '@/components/operate-modal'
import { useUserInfoContext } from '@/context/userInfo';
import { usePortalBranding } from '@/hooks/usePortalBranding';
import BrandLogo from '@/app/(core)/components/top-menu/brandLogo';
import Notifications from '@/components/notifications';
import UserInfo from '@/app/(core)/components/top-menu/user-info';
import { resolveAppDescription, resolveAppDisplayName, resolveAppTag } from '@/utils/appDisplayName';
import styles from './index.module.scss';
import { useSearchParams } from 'next/navigation';
import OpsHomepageDashboard from '@/app/module-link/homepage/Dashboard';
import HomepageFallbackNotice from '@/app/module-link/homepage/FallbackNotice';
import { hrefAfterOrgInit } from '@/app/module-link/homepage/landing';

const MINT_PALETTE = {
  bg: 'radial-gradient(circle at 8% 88%, rgba(154, 228, 212, 0.72) 0%, transparent 50%), radial-gradient(circle at 26% 72%, rgba(179, 236, 223, 0.45) 0%, transparent 46%), radial-gradient(circle at 88% 12%, rgba(203, 212, 226, 0.68) 0%, transparent 48%), radial-gradient(circle at 52% 44%, rgba(233, 237, 244, 0.85) 0%, transparent 65%), linear-gradient(135deg, #e1e6ef 0%, #d1ebe4 100%)',
  cardBg: 'rgba(255, 255, 255, 0.72)',
  cardBorder: 'rgba(255, 255, 255, 0.85)',
  cardHoverBorder: '#9cc7be',
  cardHoverBg: 'rgba(255, 255, 255, 0.92)',
  cardShadow: '0 8px 24px rgba(27, 32, 40, 0.06)',
  iconWellBg: '#f1f6f5',
  iconWellBorder: '#dde6e5',
  accent: '#0f766e',
  accentSoft: '#d9eee9',
  textPrimary: '#1b2028',
  textMuted: '#5e6878',
  pillBg: 'rgba(255, 255, 255, 0.74)',
  pillBorder: 'rgba(255, 255, 255, 0.85)',
};

const ICON_OPTICAL_SCALE: Record<string, number> = {
  opspilot: 1.04,
  moxingguanli1: 1.04,
  'system-manager': 1.04,
  monitor: 1.08,
  alarm: 1.12,
  gongju: 1.15,
  liuchengguanli1: 1.12,
  node: 1.12,
};

const ORCA_PALETTE = {
  bg: 'radial-gradient(circle at 12% 88%, rgba(0, 229, 200, 0.12) 0%, transparent 48%), radial-gradient(circle at 86% 12%, rgba(0, 229, 200, 0.08) 0%, transparent 46%), linear-gradient(155deg, #020b14 0%, #050f1f 55%, #071929 100%)',
  cardBg: 'rgba(9, 25, 41, 0.9)',
  cardBorder: '#1b3d54',
  cardHoverBorder: '#00e5c8',
  cardHoverBg: 'rgba(13, 34, 55, 0.96)',
  cardShadow: '0 8px 28px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(0, 229, 200, 0.12)',
  iconWellBg: '#050f1f',
  iconWellBorder: '#1b3d54',
  accent: '#00e5c8',
  accentSoft: 'rgba(0, 229, 200, 0.14)',
  textPrimary: '#e8f4f8',
  textMuted: '#a9d3e2',
  pillBg: 'rgba(9, 25, 41, 0.82)',
  pillBorder: '#1b3d54',
};

const ControlPage = () => {
  const { t } = useTranslation();
  const { get, post } = useApiClient();
  const { clientData, appConfigList, loading, appConfigLoading, refreshAppConfig } = useClientData();
  const { loading: userLoading, isFirstLogin } = useUserInfoContext();
  const [isPopoverVisible, setIsPopoverVisible] = useState<boolean>(false);
  const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
  const [form] = Form.useForm();
  const { locale } = useLocale();
  const { mode } = useThemeMode();
  const { portalName, logoUrl } = usePortalBranding();
  const palette = mode === 'dark' ? ORCA_PALETTE : MINT_PALETTE;

  // 自定义设置相关状态
  const [customSettingsVisible, setCustomSettingsVisible] = useState<boolean>(false);
  const [addedApps, setAddedApps] = useState<ClientData[]>([]);
  const [customSettingsLoading, setCustomSettingsLoading] = useState<boolean>(false);

  // 拖拽相关状态
  const [draggedItem, setDraggedItem] = useState<ClientData | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const draggedIndexRef = useRef<number | null>(null);

  const isDemoEnv = process.env.NEXT_PUBLIC_IS_DEMO_ENV === 'true';
  const zhlocale = locale === 'zh-CN';
  const consoleTitle = t('opsConsole.console', undefined, { portalName });
  const consoleDescription = t('opsConsole.description').replace(/BlueKing Lite/g, portalName);

  const displayApps = (appConfigList.length > 0 ? appConfigList : clientData).filter(item => item.name !== 'ops-console');

  useEffect(() => {
    if (appConfigLoading || loading) return;

    if (appConfigList.length > 0) {
      setAddedApps(appConfigList);
    } else {
      setAddedApps(clientData);
    }
  }, [clientData, appConfigList, appConfigLoading, loading]);

  const availableApps = clientData.filter(
    item => !addedApps.some(added => added.id === item.id)
  );

  useEffect(() => {
    const consoleContainer = document.querySelector('.console-container');
    const parentElement = consoleContainer?.parentElement;

    if (parentElement) {
      parentElement.style.padding = '0';
      return () => {
        // clean padding style when component unmount
        try {
          if (document.contains(parentElement)) {
            parentElement.style.padding = '';
          }
        } catch (e) {
          console.log('clean padding:', e);
        }
      };
    }
  }, []);

  const handleApplyDemoClick = () => {
    window.open('https://www.canway.net/apply.html', '_blank');
  };

  const handleContactUsClick = () => {
    setIsPopoverVisible(!isPopoverVisible);
  };

  const popoverContent = (
    <>
      <div className="border-b border-[var(--color-border-1)]">
        <div className="flex items-center mb-2">
          <Icon type="dadianhua" className="mr-1 text-[var(--color-primary)]" />
          <span>{t('opsConsole.serviceHotline')}:</span>
        </div>
        <p className="text-blue-600 mb-4">020-38847288</p>
      </div>
      <div className="pt-4">
        <div className="flex items-center mb-2">
          <Icon type="qq" className="mr-1 text-[var(--color-primary)]" />
          <span>{t('opsConsole.qqConsultation')}:</span>
        </div>
        <p className="text-blue-600">3593213400</p>
      </div>
    </>
  );

  const handleCardClick = (url: string) => {
    window.open(url, '_blank');
  };

  const handleOk = async () => {
    try {
      setConfirmLoading(true);
      const values = await form.validateFields();
      await post('/console_mgmt/init_user_set/', {
        group_name: values.group_name,
      });
      message.success(t('common.saveSuccess'));
      try {
        const landing = await get('/operation_analysis/api/homepage/landing/');
        const nextHref = hrefAfterOrgInit(landing);
        if (nextHref) {
          window.location.href = nextHref;
          return;
        }
      } catch {
        // 组织已经创建成功。落地解析失败时仍刷新工作台。
      }
      window.location.reload();
    } catch {
      message.error(t('common.saveFailed'));
    } finally {
      setConfirmLoading(false);
    }
  };


  const handleCustomSettingsCancel = () => {
    setAddedApps(appConfigList.length > 0 ? appConfigList : clientData);
    setCustomSettingsVisible(false);
  };

  const handleCustomSettingsSave = async () => {
    try {
      setCustomSettingsLoading(true);
      const appConfigListToSave: AppConfigItem[] = addedApps.map((app, index) => ({
        ...app,
        index,
      }));
      await post('/console_mgmt/user_app_sets/configure_user_apps/', {
        app_config_list: appConfigListToSave,
      });
      message.success(t('common.saveSuccess'));
      refreshAppConfig();
      setCustomSettingsVisible(false);
    } catch (error) {
      console.error(error);
    } finally {
      setCustomSettingsLoading(false);
    }
  };

  const handleAddApp = useCallback((app: ClientData) => {
    setAddedApps(prev => [...prev, app]);
  }, []);

  const handleRemoveApp = useCallback((appId: string) => {
    setAddedApps(prev => prev.filter(app => app.id !== appId));
  }, []);

  const handleDragStart = useCallback((e: React.DragEvent, app: ClientData, index: number) => {
    setDraggedItem(app);
    draggedIndexRef.current = index;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', app.id);
  }, []);

  // 拖拽经过
  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedIndexRef.current !== null && draggedIndexRef.current !== index) {
      setDragOverIndex(index);
    }
  }, []);

  // 拖拽离开 - 仅在真正离开容器时才清除
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    const relatedTarget = e.relatedTarget as HTMLElement;
    const currentTarget = e.currentTarget as HTMLElement;
    // 如果离开后进入的元素不是当前元素的子元素，则清除状态
    if (!currentTarget.contains(relatedTarget)) {
      setDragOverIndex(null);
    }
  }, []);

  // 放置
  const handleDrop = useCallback((e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndex = draggedIndexRef.current;

    if (sourceIndex === null || sourceIndex === targetIndex) {
      setDragOverIndex(null);
      return;
    }

    setAddedApps(prev => {
      const newApps = [...prev];
      const [draggedApp] = newApps.splice(sourceIndex, 1);
      newApps.splice(targetIndex, 0, draggedApp);
      return newApps;
    });

    setDragOverIndex(null);
    setDraggedItem(null);
    draggedIndexRef.current = null;
  }, []);

  // 拖拽结束
  const handleDragEnd = useCallback(() => {
    setDraggedItem(null);
    setDragOverIndex(null);
    draggedIndexRef.current = null;
  }, []);

  const getDragIndicatorPosition = useCallback((index: number): 'left' | 'right' | null => {
    if (draggedIndexRef.current === null || dragOverIndex === null) return null;
    if (dragOverIndex !== index) return null;
    if (draggedIndexRef.current > dragOverIndex) return 'left';
    if (draggedIndexRef.current < dragOverIndex) return 'right';
    return null;
  }, [dragOverIndex]);

  const pageBackgroundStyle: React.CSSProperties = {
    background: palette.bg,
  };

  return (
    <>
      <div
        className={`relative flex min-h-screen w-full flex-col px-6 pb-10 pt-5 sm:px-10 lg:px-12 console-container ${
          mode === 'dark' ? 'dark' : ''
        }`}
        style={pageBackgroundStyle}
      >
        {/* Row 1: Logo + 右上角模块/日期/自定义/通知/用户 */}
        <div className="mb-7 flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border backdrop-blur-md"
              style={{
                borderColor: palette.pillBorder,
                backgroundColor: palette.pillBg,
              }}
            >
              <BrandLogo src={logoUrl} size={36} />
            </div>
            <span
              className="font-display truncate text-lg font-semibold tracking-wide"
              style={{ color: palette.textPrimary }}
            >
              {portalName}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">

            <div
              className="hidden items-center gap-3 rounded-full border px-4 py-1.5 backdrop-blur-md md:flex"
              style={{
                borderColor: palette.pillBorder,
                backgroundColor: palette.pillBg,
              }}
            >
              <div className="flex items-baseline gap-1.5">
                <span className="text-[11px]" style={{ color: palette.textMuted }}>模块</span>
                <span className="font-display text-sm font-semibold tabular-nums" style={{ color: palette.textPrimary }}>
                  {(loading || userLoading || appConfigLoading) ? '—' : displayApps.length}
                </span>
              </div>
              <div className="h-3.5 w-px bg-[var(--color-border-2)]" />
              <span className="font-display text-sm font-medium tabular-nums" style={{ color: palette.textMuted }}>
                {dayjs().format('MM/DD')}
              </span>
            </div>

            {!(loading || userLoading || appConfigLoading) && (
              <button
                type="button"
                onClick={() => setCustomSettingsVisible(true)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition-all hover:opacity-90"
                style={{
                  borderColor: palette.pillBorder,
                  backgroundColor: palette.pillBg,
                  color: palette.textPrimary,
                }}
              >
                <SettingOutlined className="text-xs" />
                <span>{t('opsConsole.customSettings')}</span>
              </button>
            )}

            <div
              className="flex items-center gap-2 rounded-full border px-2.5 py-1 backdrop-blur-md"
              style={{
                borderColor: palette.pillBorder,
                backgroundColor: palette.pillBg,
              }}
            >
              <Notifications />
              <div className="h-4 w-px bg-[var(--color-border-2)]" />
              <UserInfo />
            </div>
          </div>
        </div>

        {/* Row 2: 欢迎标题 + 描述 */}
        <div className="mb-6">
          <div className="min-w-0 max-w-2xl">
            <h1
              className="font-display mb-1.5 text-2xl font-semibold tracking-tight sm:text-3xl"
              style={{ color: palette.textPrimary }}
            >
              {consoleTitle}
            </h1>
            <p
              className="text-sm leading-relaxed break-words"
              style={{ color: palette.textMuted }}
            >
              {consoleDescription}
            </p>
          </div>
        </div>

          {isDemoEnv && (
            <div className="absolute right-4 top-4 flex flex-col text-sm">
              <div
                onClick={handleApplyDemoClick}
                className={`bg-gradient-to-b from-teal-500 tracking-[3px] to-cyan-600 text-white rounded-3xl shadow-md flex items-center justify-center mb-2 cursor-pointer py-1 ${zhlocale ? 'w-[32px]' : 'px-1'}`}
                style={zhlocale ? {
                  writingMode: "vertical-rl",
                  textOrientation: "upright",
                } : {}}
              >
                {t('opsConsole.freeApply')}
              </div>
              <Popover
                content={popoverContent}
                visible={isPopoverVisible}
                trigger="click"
                placement="left"
                onVisibleChange={setIsPopoverVisible}
              >
                <div
                  onClick={handleContactUsClick}
                  className={`bg-gradient-to-b from-teal-500 tracking-[3px] to-cyan-600 text-white rounded-3xl shadow-md flex items-center justify-center mb-2 cursor-pointer py-1 ${zhlocale ? 'w-[32px]' : 'px-1'}`}
                  style={zhlocale ? {
                    writingMode: "vertical-rl",
                    textOrientation: "upright",
                  } : {}}
                >
                  <Icon type="lianxiwomen1" className={`${zhlocale ? 'mb-1' : 'mr-1'}`} />
                  {t('opsConsole.contactUs')}
                </div>
              </Popover>
            </div>
          )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {(loading || userLoading || isFirstLogin || appConfigLoading) ? (
            Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className={`relative flex h-[200px] flex-col justify-between rounded-2xl border p-5 backdrop-blur-md ${
                  mode === 'dark'
                    ? 'border-[#112b42] bg-[#091929]/75'
                    : 'border-white/70 bg-white/70'
                }`}
              >
                <Skeleton active paragraph={{ rows: 3 }} />
              </div>
            ))
          ) : (
            displayApps.map((cardData: ClientData, index: number) => (
              <div
                key={cardData.id || index}
                className="group relative flex min-h-[196px] cursor-pointer flex-col justify-between rounded-2xl border p-5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  backgroundColor: palette.cardBg,
                  borderColor: palette.cardBorder,
                  boxShadow: palette.cardShadow,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = palette.cardHoverBorder;
                  e.currentTarget.style.backgroundColor = palette.cardHoverBg;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = palette.cardBorder;
                  e.currentTarget.style.backgroundColor = palette.cardBg;
                }}
                onClick={() => handleCardClick(cardData.url)}
              >
                <div>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
                      style={{
                        borderColor: palette.iconWellBorder,
                        backgroundColor: palette.iconWellBg,
                      }}
                    >
                      <Icon
                        type={cardData.icon || cardData.name}
                        className="text-4xl"
                        style={{
                          transform: `scale(${ICON_OPTICAL_SCALE[cardData.icon || cardData.name] ?? 1})`,
                        }}
                      />
                    </div>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200"
                      style={{
                        borderColor: palette.iconWellBorder,
                        backgroundColor: palette.iconWellBg,
                        color: palette.textMuted,
                      }}
                      title={t('opsConsole.clickToEnter')}
                    >
                      <ArrowRightOutlined className="-rotate-45 text-xs transition-transform duration-200 group-hover:rotate-0" />
                    </span>
                  </div>

                  <h2
                    className="font-display mb-2 text-lg font-semibold tracking-tight"
                    style={{ color: palette.textPrimary }}
                  >
                    {resolveAppDisplayName(cardData, t)}
                  </h2>

                  {cardData.tags && cardData.tags.length > 0 && (
                    <div className="mb-3 flex flex-wrap items-center gap-1.5">
                      {cardData.tags.map((tag: string) => (
                        <span
                          key={tag}
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: palette.accentSoft,
                            color: palette.accent,
                          }}
                        >
                          {resolveAppTag(tag, t)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <p className="line-clamp-2 text-xs leading-5" style={{ color: palette.textMuted }}>
                  {resolveAppDescription(cardData, t)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      <OperateModal
        title={t('opsConsole.initUserSet')}
        visible={isFirstLogin && !userLoading}
        closable={false}
        footer={[
          <Button key="submit" type="primary" loading={confirmLoading} onClick={handleOk}>
            {t('common.confirm')}
          </Button>
        ]}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="group_name"
            label={t('opsConsole.group')}
            rules={[
              { required: true, message: `${t('common.inputMsg')}${t('opsConsole.group')}` }
            ]}
          >
            <Input placeholder={`${t('common.inputMsg')}${t('opsConsole.group')}`} />
          </Form.Item>
        </Form>
      </OperateModal>

      {/* 自定义设置对话框 */}
      <OperateModal
        title={t('opsConsole.customSettings')}
        visible={customSettingsVisible}
        onCancel={handleCustomSettingsCancel}
        width={800}
        footer={[
          <Button key="cancel" onClick={handleCustomSettingsCancel}>
            {t('common.cancel')}
          </Button>,
          <Button key="save" type="primary" loading={customSettingsLoading} onClick={handleCustomSettingsSave}>
            {t('common.save')}
          </Button>
        ]}
      >
        <div className="py-4">
          <div className="mb-6">
            <div className="text-[var(--color-text-2)] mb-3">{t('opsConsole.added')}</div>
            <div className="flex flex-wrap gap-3">
              {addedApps.map((app, index) => {
                const indicatorPosition = getDragIndicatorPosition(index);
                return (
                  <div
                    key={app.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, app, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                    className={`
                      ${styles.dragIndicator} flex items-center gap-2 px-3 py-1.5 rounded-md cursor-move transition-all
                      bg-[var(--color-primary-1)]
                      ${draggedItem?.id === app.id ? 'opacity-50' : ''}
                      ${indicatorPosition === 'left' ? styles.activeLeft : ''}
                      ${indicatorPosition === 'right' ? styles.activeRight : ''}
                    `}
                  >
                    <HolderOutlined className="text-[var(--color-primary)] cursor-grab" />
                    <Icon type={app.icon || app.name} className="text-lg text-[var(--color-primary)]" />
                    <span className="text-[var(--color-primary)]">{resolveAppDisplayName(app, t)}</span>
                    {app.name !== "ops-console" && <CloseOutlined
                      className="text-[var(--color-primary)] hover:text-gray-400 cursor-pointer text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveApp(app.id);
                      }}
                    />}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[var(--color-text-2)] mb-3">{t('opsConsole.availableApps')}</div>
            <div className="flex flex-wrap gap-3">
              {availableApps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-[var(--color-border-1)] bg-[var(--color-bg-1)] hover:border-[var(--color-primary)] transition-colors"
                >
                  <Icon type={app.icon || app.name} className="text-lg text-[var(--color-primary)]" />
                  <span className="text-[var(--color-text-1)]">{resolveAppDisplayName(app, t)}</span>
                  <PlusOutlined
                    className="text-[var(--color-text-3)] hover:text-[var(--color-primary)] cursor-pointer"
                    onClick={() => handleAddApp(app)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </OperateModal>
    </>
  );
};

const OpsConsoleHomePage = () => {
  const searchParams = useSearchParams();
  const dashboardId = searchParams.get('dashboard_id')?.trim();
  if (dashboardId) {
    return <OpsHomepageDashboard dashboardId={dashboardId} />;
  }
  return (
    <>
      <HomepageFallbackNotice />
      <ControlPage />
    </>
  );
};

export default OpsConsoleHomePage;
