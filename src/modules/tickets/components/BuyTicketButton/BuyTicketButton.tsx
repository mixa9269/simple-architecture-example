import { Button } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';
import type { Props } from './types';

export function BuyTicketButton(props: Props) {
  const { isVisible, label, onBuy } = usePresenter(props);

  if (!isVisible) return null;

  return (
    <div className={styles.footer}>
      <Button variant="light" radius="xl" size="xs" aria-label={label} onClick={onBuy}>
        Buy ticket
      </Button>
    </div>
  );
}
