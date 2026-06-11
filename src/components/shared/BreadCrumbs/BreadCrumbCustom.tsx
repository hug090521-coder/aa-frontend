import { useLocation } from 'react-router-dom';
import { protectedRoutes } from '@/configs/routes.config';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

const matchPath = (actualPath: string, patternPath: string) => {
    // Tách các đoạn của actualPath và patternPath
    const actualSegments = actualPath.split('/').filter((x) => x);
    const patternSegments = patternPath.split('/').filter((x) => x);

    // Kiểm tra độ dài đoạn có khớp không
    if (actualSegments.length !== patternSegments.length) {
        return false;
    }

    // Tạo regex cho từng đoạn
    const isMatch = patternSegments.every((segment, index) => {
        // Nếu đoạn là placeholder (bắt đầu bằng :), lưu giá trị tương ứng
        if (segment.startsWith(':')) {
            return true; // Placeholder khớp với bất kỳ giá trị
        }
        // Nếu không phải placeholder, so sánh trực tiếp
        return segment === actualSegments[index];
    });

    return isMatch;
};

export const BreadCrumbs = () => {
    const { t } = useTranslation();
    const location = useLocation();
    const pathnames = location.pathname.split('/').filter(x => x);

    return (
        <ul className="flex flex-row w-full pl-0 my-1">
            {pathnames.map((value, index) => {
                const last = index === pathnames.length - 1;
                const to = `/${pathnames.slice(0, index + 1).join('/')}`;
                const route = protectedRoutes.find(route => matchPath(to, route.path));
                const routeName = route?.translateKey || "";
                const routeNameParent = route?.translateKeyParent || "";

                return (
                    <>
                        {routeNameParent && <li key={`parent_${to}`}
                            className='flex relative flex-row items-center text-[13px] mr-3 pr-4 after:content-["/"] after:text-gray-400 after:absolute after:right-0 last:after:hidden'
                        >
                            <span
                                className={"text-gray-400"}
                            >{t(routeNameParent)}</span>
                        </li >}
                        <li key={to}
                            className='flex relative flex-row items-center text-[13px] mr-3 pr-4 after:content-["/"] after:text-gray-400 after:absolute after:right-0 last:after:hidden'
                        >
                            <span
                                className={cn(
                                    last ? "text-black" : "text-gray-400"
                                )}
                            >{t(routeName)}</span>
                        </li>
                    </>
                );
            })}
        </ul >
    );
};
