import { DASHBOARD_CONTAINER_RELOAD } from "@/components/ui/utils/constants";
import { TOKEN_NAME_IN_STORAGE } from "@/constants/api.constant";
import cookiesStorage from "@/utils/cookiesStorage";
import { type FC, useCallback, useEffect, useState } from "react";


type DashboardContainerProps = {
    dashboardId: string;
    isActive: boolean;
};

const setCssIframeDashboard = (dashboardId: string) => {
    const iframeDashboard = document.querySelector<HTMLIFrameElement>(
        `#dashboard_container_${dashboardId} iframe`,
    );
    if (iframeDashboard) {
        iframeDashboard.style.width = '100%';
        iframeDashboard.style.height = '3200px';
        iframeDashboard.style.border = 'none';
    }
};

export const DashboardContainer: FC<DashboardContainerProps> = (props) => {
    const { dashboardId, isActive } = props;
    const [isLoaded, setIsLoaded] = useState(false); // Đánh dấu là đã load report rồi

    const handleShowDashboardReport = useCallback(() => {
        // Define the function ftag
        const ftag = (...args: (string | boolean | any)[]) => {
            (window as any).dataLayer.push(args);
        };
        // Initialize dataLayer and other script contents
        (window as any).dataLayer = [];
        ftag('__container', `dashboard_container_${dashboardId}`);
        ftag('__supersetDomain', import.meta.env.VITE_DASHBOARD_URL);
        ftag('__appTokenApi', `${import.meta.env.VITE_BASE_URL}/api/report/token`);
        ftag('__dashboardId', dashboardId);
        ftag('__hideTitle', false);
        ftag('__hideTab', false);
        ftag('__hideChartControls', false);
        ftag('__showFilter', true);
        ftag('__expandFilter', true);
        ftag('__jwtKey', `${cookiesStorage.getItem(TOKEN_NAME_IN_STORAGE)}`);
        ftag('__width', '100%');
        ftag('__height', '3200px');
        // eslint-disable-next-line unused-imports/no-unused-vars
        ftag('__onLoadCompleted', () => {
            setCssIframeDashboard(dashboardId);
        });

        // Load the script
        if (!(window as any).report) {
            const script = document.createElement('script');
            script.src = '/assets/embed.js';
            script.type = 'module';
            script.crossOrigin = '';
            document.body.appendChild(script);
        } else {
            (window as any).report.reload(dashboardId, {});
        }
    }, []);

    useEffect(() => {
        if (isActive && !isLoaded) {
            handleShowDashboardReport();
            setCssIframeDashboard(dashboardId);
            setIsLoaded(true);
        }
    }, [isActive]);

    // Effect để reload định kỳ mỗi 5 phút sau khi đã load
    useEffect(() => {
        if (isActive && isLoaded) {
            const interval = setInterval(() => {
                if ((window as any).report) {
                    (window as any).report.reload(dashboardId, {});
                    setCssIframeDashboard(dashboardId);
                    console.log('Reload IFrame', `dashboard_container_${dashboardId}`)
                }
            }, DASHBOARD_CONTAINER_RELOAD); // 5 phút

            return () => clearInterval(interval);
        }
    }, [isActive, isLoaded, dashboardId]);

    return (
        <div>
            <style>
                {`.form-item {
          margin: 0px 0px;
        }`}
            </style>
            <div id={`dashboard_container_${dashboardId}`}></div>
        </div>
    );
}

