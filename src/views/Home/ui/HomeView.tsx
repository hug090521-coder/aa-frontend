import { Helmet } from "react-helmet-async";
import { DashboardContainer } from "./DashboardContainer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { useHome } from "../lib/useHome";
import useTranslation from "@/utils/hooks/useTranslation";

const dashboardId = import.meta.env.VITE_DASHBOARD_ID


export const HomeView = () => {
    const { t } = useTranslation();

    const {
        isLoading,
        isError,
        activeTab,
        setActiveTab,
        reportDashboards,
        // dashboardList,
        // dashboardSelecteds,
    } = useHome();

    if (isLoading) {
        return <></>;
    }

    if (isError) {
        return <>{t('dashboardReport.somethingWentWrong')}</>;
    }

    if (!reportDashboards || reportDashboards.length === 0) {
        return <>{t('dashboardReport.noData')}</>;
    }
    return (
        <>
            <Helmet>
                <title>{`${t('nav.dashboard')} – Agent Assist`}</title>
            </Helmet>
            <div className='bg-white rounded-lg border border-gray-200 flex flex-col h-full'>
                {/* <div className='w-full flex justify-between items-center mb-1'>
                    <h1 className="text-xl font-medium">
                        {t("dashboard.title")}
                    </h1>
                </div> */}

                <Tabs
                    defaultValue={activeTab}
                    onValueChange={setActiveTab}
                // className="!rounded-none"
                >
                    <div className="w-full flex justify-between items-center border-b border-gray-200">
                        <TabsList className="flex gap-2 w-fit px-1">
                            {
                                reportDashboards.map((item) => (
                                    <TabsTrigger
                                        key={item.dashboardId}
                                        value={item.dashboardId}
                                    >
                                        {item.name}
                                    </TabsTrigger>
                                ))
                            }
                        </TabsList>
                        {/* <CheckboxTabs
                                options={dashboardList}
                                selecteds={dashboardSelecteds}
                            /> */}
                    </div>
                    {
                        reportDashboards.map((item) => (
                            <TabsContent key={item.dashboardId}
                                value={item.dashboardId}
                                forceMount={true}
                                hidden={activeTab !== item.dashboardId}
                            >
                                <DashboardContainer
                                    dashboardId={item.dashboardId}
                                    isActive={activeTab === item.dashboardId}
                                />
                            </TabsContent>
                        ))
                    }
                </Tabs>
            </div>
        </>
    );
}

