import request from "@/utils/request";

const GAMECATEGORYDATA_BASE_URL = "/api/v1/game-category-data";

const GameCategoryDataAPI = {
  /** 获取游戏列分页数据 */
  getPage(queryParams?: GameCategoryDataPageQuery) {
    return request<any, PageResult<GameCategoryDataPageVO[]>>({
      url: `${GAMECATEGORYDATA_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取游戏列表单数据
   *
   * @param id 游戏列ID
   * @returns 游戏列表单数据
   */
  getFormData(id: number) {
    return request<any, GameCategoryDataForm>({
      url: `${GAMECATEGORYDATA_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加游戏列
   *
   *  @param data 游戏列表单数据
   */
  add(data: GameCategoryDataForm) {
    return request({
      url: `${GAMECATEGORYDATA_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新游戏列
   *
   * @param id 游戏列ID
   * @param data 游戏列表单数据
   */
  update(id: number, data: GameCategoryDataForm) {
    return request({
      url: `${GAMECATEGORYDATA_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除游戏列，多个以英文逗号(,)分割
   *
   * @param ids 游戏列ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${GAMECATEGORYDATA_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default GameCategoryDataAPI;

/** 游戏列分页查询参数 */
export interface GameCategoryDataPageQuery extends PageQuery {
  /** 游戏分类id */
  pid?: number;
  /** 游戏标题 */
  title?: string;
  /** 状态 */
  status?: boolean;
  /** 游戏供应商 */
  provider?: string;
}

/** 游戏列表单对象 */
export interface GameCategoryDataForm {
  /** 游戏id */
  id?: number;
  /** 游戏分类id */
  pid?: number;
  /** 游戏标题 */
  title?: string;
  /** 游戏图标 */
  icon?: string;
  /** 排序 */
  sort?: number;
  /** 状态 */
  status?: number;
  /** 跳转链接 */
  targetUrl?: string;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
  /** 是否删除 */
  isDeleted?: number;
  /** 供应商 */
  provider?: string;
  /** 是否热门 */
  isHot?: boolean;
}

/** 游戏列分页对象 */
export interface GameCategoryDataPageVO {
  /** 游戏id */
  id?: number;
  /** 游戏分类id */
  pid?: number;
  /** 游戏标题 */
  title?: string;
  /** 游戏图标 */
  icon?: string;
  /** 排序 */
  sort?: number;
  /** 状态 */
  status?: number;
  /** 跳转链接 */
  targetUrl?: string;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
  /** 是否删除 */
  isDeleted?: number;
}
