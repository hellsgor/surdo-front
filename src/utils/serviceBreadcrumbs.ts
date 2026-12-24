import type { ServicePage } from '@/types/ServicePage';

export function getServiceBreadcrumbs({ title }: Pick<ServicePage, 'title'>) {
  return [{ label: 'Главная', href: '/' }, { label: title }];
}
