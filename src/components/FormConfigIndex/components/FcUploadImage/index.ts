export const FcUploadImageRule = {
  menu: "main",
  icon: "icon-image",
  label: "自定义上传",
  //唯一 ID
  name: "picture",
  //组件可以配置的事件
  event: ["click"],
  languageKey: ["add", "operation", "dataEmpty"],
  input: true,
  rule() {
    //组件的渲染规则
    return {
      //组件的名称, 与上一步是对应
      type: "FcUploadImage",
      field: "formCreatePicture",
      props: {
        title: "自定义上传",
        formCreateInject: {},
        modelValue: "",
      },
    };
  },
  props() {
    //组件右侧的配置项,与组件中的 props 对应
    return [];
  },
};
