import { type FC } from 'react';

import { type BreadcrumbsRoute } from 'use-react-router-breadcrumbs';
import { BreadCrumbs } from '../BreadCrumbs/BreadCrumbs';

type PageHeaderProps = {
	title: string;
	breadCrumbs?: BreadcrumbsRoute<string>[];
};

export const PageHeader: FC<PageHeaderProps> = (props) => {
	const { title, breadCrumbs } = props;
	return (
		<div className="flex flex-col w-full mb-5">
			<h4 className="text-md font-body text-black font-bold mb-1">
				{title}
			</h4>
			<BreadCrumbs breadCrumbs={breadCrumbs} />
		</div>
	);
};
