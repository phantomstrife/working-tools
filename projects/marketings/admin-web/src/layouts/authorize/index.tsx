import { useStyle } from './use-style';

export const LayoutAuthorize: AdminWeb.Router.Layout = (properties) => {
   const { children } = properties;
   const { root, content } = useStyle;

   return (
      <div className={root.wrapper()}>
         <div className={content.wrapper()}>{children}</div>
      </div>
   );
};
