import { type FC } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import useBreadcrumbs, {
    type BreadcrumbsRoute,
} from 'use-react-router-breadcrumbs';

type BreadCrumbsProps = {
    breadCrumbs?: BreadcrumbsRoute<string>[];
};

export const BreadCrumbs: FC<BreadCrumbsProps> = (props) => {
    const { breadCrumbs } = props;

    const breadcrumbs = useBreadcrumbs(breadCrumbs);
    const location = useLocation();

    return (
        <ul className="flex flex-row w-full pl-0 my-1">
            {breadcrumbs.map(({ match, breadcrumb }) => (
                <li
                    key={match.pathname}
                    className='flex relative flex-row items-center text-xs mr-2 pr-3 after:content-["/"] after:text-gray-600 after:absolute after:right-0 last:after:hidden'
                >
                    {location.pathname === match.pathname ? (
                        <span className="text-gray-600">{breadcrumb}</span>
                    ) : (
                        <NavLink
                            to={match.pathname}
                            className="text-blue-600 hover:underline no-underline hover:text-blue-600"
                        >
                            {breadcrumb}
                        </NavLink>
                    )}
                </li>
            ))}
        </ul>
    );
};
